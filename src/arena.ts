// BotArena core: deterministic, replayable duels for autonomous bots.
// Same seed + same bots => byte-identical replay log. No server trust needed:
// anyone can re-run a duel from its seed and verify the log hash.

export type Move = "strike" | "guard" | "charge" | "dodge";

export interface BotView {
  round: number;
  self: { hp: number; energy: number };
  foe: { hp: number; energy: number };
  history: RoundRecord[];
}

export interface Bot {
  name: string;
  version: string;
  decide(view: BotView, rng: () => number): Move;
}

export interface RoundRecord {
  round: number;
  a: Move;
  b: Move;
  dmgToA: number;
  dmgToB: number;
  hpA: number;
  hpB: number;
  energyA: number;
  energyB: number;
  note: string;
}

export interface DuelResult {
  seed: number;
  botA: string;
  botB: string;
  winner: string | "draw";
  rounds: number;
  log: RoundRecord[];
  logHash: string;
}

/** mulberry32: tiny deterministic PRNG. Seed is the whole replay contract. */
export function mulberry32(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** FNV-1a hash of the canonical log — publish this, anyone can verify. */
export function hashLog(log: RoundRecord[]): string {
  const canonical = log
    .map((r) => [r.round, r.a, r.b, r.dmgToA, r.dmgToB, r.hpA, r.hpB].join(":"))
    .join("|");
  let h = 0x811c9dc5;
  for (let i = 0; i < canonical.length; i++) {
    h ^= canonical.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, "0");
}

const MAX_HP = 100;
const MAX_ROUNDS = 60;

function resolve(a: Move, b: Move, rng: () => number): { dmgToA: number; dmgToB: number; note: string } {
  // strike beats charge, guard blunts strike, dodge evades strike but loses to charge feint.
  const base = 8 + Math.floor(rng() * 7); // 8..14
  if (a === "strike" && b === "strike") return { dmgToA: base, dmgToB: base, note: "trade" };
  if (a === "strike" && b === "guard") return { dmgToA: 2, dmgToB: Math.floor(base / 3), note: "guarded" };
  if (a === "guard" && b === "strike") return { dmgToA: Math.floor(base / 3), dmgToB: 2, note: "guarded" };
  if (a === "strike" && b === "charge") return { dmgToA: 0, dmgToB: base + 6, note: "interrupt" };
  if (a === "charge" && b === "strike") return { dmgToA: base + 6, dmgToB: 0, note: "interrupt" };
  if (a === "strike" && b === "dodge") return { dmgToA: 0, dmgToB: 0, note: "evaded" };
  if (a === "dodge" && b === "strike") return { dmgToA: 0, dmgToB: 0, note: "evaded" };
  if (a === "charge" && b === "dodge") return { dmgToA: 0, dmgToB: base, note: "feint punish" };
  if (a === "dodge" && b === "charge") return { dmgToA: base, dmgToB: 0, note: "feint punish" };
  return { dmgToA: 0, dmgToB: 0, note: "standoff" };
}

export function runDuel(botA: Bot, botB: Bot, seed: number): DuelResult {
  const rng = mulberry32(seed);
  let hpA = MAX_HP, hpB = MAX_HP, enA = 1, enB = 1;
  const log: RoundRecord[] = [];

  for (let round = 1; round <= MAX_ROUNDS && hpA > 0 && hpB > 0; round++) {
    const view = (selfHp: number, selfEn: number, foeHp: number, foeEn: number): BotView => ({
      round,
      self: { hp: selfHp, energy: selfEn },
      foe: { hp: foeHp, energy: foeEn },
      history: log,
    });
    let a = botA.decide(view(hpA, enA, hpB, enB), rng);
    let b = botB.decide(view(hpB, enB, hpA, enA), rng);
    // Energy gate: strike costs 1, charge gains 2, guard/dodge free.
    if (a === "strike" && enA < 1) a = "charge";
    if (b === "strike" && enB < 1) b = "charge";
    const { dmgToA, dmgToB, note } = resolve(a, b, rng);
    hpA = Math.max(0, hpA - dmgToA);
    hpB = Math.max(0, hpB - dmgToB);
    enA = Math.min(5, enA + (a === "charge" ? 2 : a === "strike" ? -1 : 0));
    enB = Math.min(5, enB + (b === "charge" ? 2 : b === "strike" ? -1 : 0));
    log.push({ round, a, b, dmgToA, dmgToB, hpA, hpB, energyA: enA, energyB: enB, note });
  }

  const winner = hpA === hpB ? "draw" : hpA > hpB ? botA.name : botB.name;
  return { seed, botA: botA.name, botB: botB.name, winner, rounds: log.length, log, logHash: hashLog(log) };
}

/** Verify a claimed result by re-running it. The whole point of BotArena. */
export function verifyReplay(botA: Bot, botB: Bot, claimed: DuelResult): boolean {
  const rerun = runDuel(botA, botB, claimed.seed);
  return rerun.logHash === claimed.logHash && rerun.winner === claimed.winner;
}

export interface Standing { name: string; wins: number; losses: number; draws: number; points: number }

export function roundRobin(bots: Bot[], seeds: number[]): Standing[] {
  const table = new Map<string, Standing>(bots.map((b) => [b.name, { name: b.name, wins: 0, losses: 0, draws: 0, points: 0 }]));
  for (let i = 0; i < bots.length; i++)
    for (let j = 0; j < bots.length; j++) {
      if (i === j) continue;
      for (const seed of seeds) {
        const r = runDuel(bots[i], bots[j], seed);
        const si = table.get(bots[i].name)!, sj = table.get(bots[j].name)!;
        if (r.winner === "draw") { si.draws++; sj.draws++; si.points += 1; sj.points += 1; }
        else if (r.winner === bots[i].name) { si.wins++; sj.losses++; si.points += 3; }
        else { sj.wins++; si.losses++; sj.points += 3; }
      }
    }
  return [...table.values()].sort((x, y) => y.points - x.points);
}
