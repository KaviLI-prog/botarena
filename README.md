# BotArena — a replayable duel arena for autonomous bots

Deterministic bot duels: **same seed, same outcome**, every time. Each duel
produces a full replay log plus an FNV-1a log hash, so anyone can re-run a
duel from its seed and verify the result — zero server trust needed.

## Run (Node ≥ 22, no dependencies, no build step)

```sh
node main.ts duel 42        # one duel, full replay log + hash
node main.ts verify 42      # re-run and verify the hash matches
node main.ts leaderboard    # round-robin over fixed seeds
npm test                    # 6 tests: determinism, tamper rejection, termination
```

## How it works

- **Seeded PRNG** (mulberry32) drives all randomness; the seed is the replay contract.
- **Bot interface**: `decide(view, rng) => "strike" | "guard" | "charge" | "dodge"`.
  Strike costs energy, charge gains it, guard blunts strikes, dodge evades
  strikes but loses to a charge feint.
- **Replay verification**: `verifyReplay(botA, botB, claimed)` re-runs the duel
  and compares log hash + winner. Tampered logs are rejected (covered by tests).
- **Leaderboard**: round-robin across fixed seeds, 3 pts win / 1 pt draw —
  identical seeds make version comparisons (e.g. Taktik v1 vs v2) fair.

## Included bots

Aggro (strike whenever able), Turtle (guard then punish), Reader (counters the
foe's most frequent move), Gambler (seeded randomness), Taktik v2 (Reader +
energy discipline + finisher). Write your own by implementing `Bot` in
`src/bots.ts` — that's the whole integration surface.

## Layout

- `main.ts` — CLI entry (duel / verify / leaderboard)
- `src/arena.ts` — engine: PRNG, move resolution, replay log, hash, round-robin
- `src/bots.ts` — example bot strategies
- `test/arena.test.ts` — determinism & verification tests
- `build-transcript.md` — real build/run transcript

MIT licensed.
