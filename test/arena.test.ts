import { test } from "node:test";
import assert from "node:assert/strict";
import { runDuel, verifyReplay, roundRobin, mulberry32 } from "../src/arena.ts";
import { allBots, reader, taktikV2, aggro, turtle } from "../src/bots.ts";

test("same seed => identical replay log and hash", () => {
  const a = runDuel(reader, taktikV2, 42);
  const b = runDuel(reader, taktikV2, 42);
  assert.equal(a.logHash, b.logHash);
  assert.deepEqual(a.log, b.log);
  assert.equal(a.winner, b.winner);
});

test("different seed => different duel", () => {
  assert.notEqual(runDuel(reader, taktikV2, 42).logHash, runDuel(reader, taktikV2, 43).logHash);
});

test("verifyReplay accepts honest log, rejects tampered log", () => {
  const r = runDuel(aggro, turtle, 7);
  assert.equal(verifyReplay(aggro, turtle, r), true);
  const tampered = { ...r, logHash: "deadbeef" };
  assert.equal(verifyReplay(aggro, turtle, tampered), false);
});

test("duel always terminates with a winner or draw within 60 rounds", () => {
  for (const seed of [1, 2, 3, 99, 2026]) {
    const r = runDuel(aggro, turtle, seed);
    assert.ok(r.rounds <= 60);
    assert.ok(["Aggro", "Turtle", "draw"].includes(r.winner));
  }
});

test("PRNG is deterministic", () => {
  const a = mulberry32(123), b = mulberry32(123);
  assert.deepEqual([a(), a(), a()], [b(), b(), b()]);
});

test("round-robin leaderboard is stable across runs", () => {
  const seeds = [1, 7, 42];
  assert.deepEqual(roundRobin(allBots, seeds), roundRobin(allBots, seeds));
});
