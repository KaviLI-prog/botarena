# BotArena build transcript

Date: 2026-12-26 10:58 UTC  Node: v24.22.1  Zero dependencies.

## node main.ts duel 42
```
BotArena duel seed=42  Reader vs Taktik
R 1 strike vs strike dmg 12/12  hp 88/88  (trade)
R 2 charge vs charge dmg 0/0  hp 88/88  (standoff)
R 3 strike vs strike dmg 13/13  hp 75/75  (trade)
R 4 dodge  vs dodge  dmg 0/0  hp 75/75  (standoff)
R 5 dodge  vs dodge  dmg 0/0  hp 75/75  (standoff)
R 6 dodge  vs dodge  dmg 0/0  hp 75/75  (standoff)
R 7 strike vs strike dmg 9/9  hp 66/66  (trade)
R 8 dodge  vs dodge  dmg 0/0  hp 66/66  (standoff)
R 9 charge vs charge dmg 0/0  hp 66/66  (standoff)
R10 strike vs strike dmg 11/11  hp 55/55  (trade)
R11 dodge  vs dodge  dmg 0/0  hp 55/55  (standoff)
R12 strike vs strike dmg 14/14  hp 41/41  (trade)
R13 dodge  vs dodge  dmg 0/0  hp 41/41  (standoff)
R14 charge vs charge dmg 0/0  hp 41/41  (standoff)
R15 strike vs strike dmg 9/9  hp 32/32  (trade)
R16 dodge  vs dodge  dmg 0/0  hp 32/32  (standoff)
R17 strike vs strike dmg 12/12  hp 20/20  (trade)
R18 dodge  vs dodge  dmg 0/0  hp 20/20  (standoff)
R19 charge vs charge dmg 0/0  hp 20/20  (standoff)
R20 strike vs strike dmg 11/11  hp 9/9  (trade)
R21 dodge  vs strike dmg 0/0  hp 9/9  (evaded)
R22 dodge  vs dodge  dmg 0/0  hp 9/9  (standoff)
R23 dodge  vs dodge  dmg 0/0  hp 9/9  (standoff)
R24 strike vs charge dmg 0/14  hp 9/0  (interrupt)
Winner: Reader in 24 rounds  logHash=5a4b808c
```

## node main.ts verify 42
```
R24 strike vs charge dmg 0/14  hp 9/0  (interrupt)
Winner: Reader in 24 rounds  logHash=5a4b808c
Replay verification: OK — identical
```

## node main.ts leaderboard
```
BotArena round-robin leaderboard (seeds: 1,7,42,1337,2026 )
Aggro    W38 L0 D2  116 pts
Turtle   W28 L8 D4  88 pts
Reader   W14 L24 D2  44 pts
Gambler  W7 L30 D3  24 pts
Taktik   W7 L32 D1  22 pts
```

## npm test
```

> botarena@1.0.0 test
> node --test test/*.test.ts

✔ same seed => identical replay log and hash (3.952549ms)
✔ different seed => different duel (2.01308ms)
✔ verifyReplay accepts honest log, rejects tampered log (0.498477ms)
✔ duel always terminates with a winner or draw within 60 rounds (0.555233ms)
✔ PRNG is deterministic (0.226519ms)
✔ round-robin leaderboard is stable across runs (9.97957ms)
ℹ tests 6
ℹ suites 0
ℹ pass 6
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 209.017034
```
