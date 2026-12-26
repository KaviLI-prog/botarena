// BotArena CLI: deterministic replayable duels for autonomous bots.
//   node main.ts duel <seed>        one duel, full replay log + hash
//   node main.ts verify <seed>      re-run and verify the hash matches
//   node main.ts leaderboard        round-robin over fixed seeds
import { runDuel, verifyReplay, roundRobin } from "./src/arena.ts";
import { allBots, reader, taktikV2 } from "./src/bots.ts";

const [cmd = "duel", arg] = process.argv.slice(2);
const seed = Number(arg ?? 42);

if (cmd === "duel" || cmd === "verify") {
  const r = runDuel(reader, taktikV2, seed);
  console.log(`BotArena duel seed=${r.seed}  ${r.botA} vs ${r.botB}`);
  for (const row of r.log)
    console.log(
      `R${String(row.round).padStart(2)} ${row.a.padEnd(6)} vs ${row.b.padEnd(6)} ` +
      `dmg ${row.dmgToA}/${row.dmgToB}  hp ${row.hpA}/${row.hpB}  (${row.note})`
    );
  console.log(`Winner: ${r.winner} in ${r.rounds} rounds  logHash=${r.logHash}`);
  if (cmd === "verify")
    console.log(`Replay verification: ${verifyReplay(reader, taktikV2, r) ? "OK — identical" : "MISMATCH"}`);
} else if (cmd === "leaderboard") {
  const seeds = [1, 7, 42, 1337, 2026];
  console.log("BotArena round-robin leaderboard (seeds:", seeds.join(","), ")");
  for (const s of roundRobin(allBots, seeds))
    console.log(`${s.name.padEnd(8)} W${s.wins} L${s.losses} D${s.draws}  ${s.points} pts`);
} else {
  console.error("Usage: node main.ts [duel|verify|leaderboard] [seed]");
  process.exit(1);
}
