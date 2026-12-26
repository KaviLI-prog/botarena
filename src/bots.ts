import type { Bot, Move } from "./arena.ts";

/** Aggro: strike whenever energy allows, charge otherwise. */
export const aggro: Bot = {
  name: "Aggro", version: "1.0",
  decide: (v) => (v.self.energy >= 1 ? "strike" : "charge"),
};

/** Turtle: guard until charged, then punish. */
export const turtle: Bot = {
  name: "Turtle", version: "1.0",
  decide: (v) => (v.self.energy >= 3 ? "strike" : v.round % 2 ? "guard" : "charge"),
};

/** Reader: counters the foe's most frequent move so far. */
export const reader: Bot = {
  name: "Reader", version: "1.0",
  decide: (v) => {
    if (v.history.length < 3) return v.self.energy >= 1 ? "strike" : "charge";
    const counts = new Map<Move, number>();
    for (const r of v.history) counts.set(r.b, (counts.get(r.b) ?? 0) + 1);
    const top = [...counts.entries()].sort((x, y) => y[1] - x[1])[0][0];
    if (top === "charge" && v.self.energy >= 1) return "strike"; // interrupt
    if (top === "strike") return "dodge";
    if (top === "guard") return "charge";
    return v.self.energy >= 1 ? "strike" : "charge";
  },
};

/** Gambler: seeded randomness — still fully replayable. */
export const gambler: Bot = {
  name: "Gambler", version: "1.0",
  decide: (v, rng) => {
    const moves: Move[] = ["strike", "guard", "charge", "dodge"];
    const m = moves[Math.floor(rng() * 4)];
    return m === "strike" && v.self.energy < 1 ? "charge" : m;
  },
};

/** Taktik v2: Reader + energy discipline + finisher when foe is low. */
export const taktikV2: Bot = {
  name: "Taktik", version: "2.0",
  decide: (v) => {
    if (v.foe.hp <= 20 && v.self.energy >= 1) return "strike";
    if (v.self.hp <= 25 && v.foe.energy >= 2) return "guard";
    return reader.decide(v, () => 0.5);
  },
};

export const allBots: Bot[] = [aggro, turtle, reader, gambler, taktikV2];
