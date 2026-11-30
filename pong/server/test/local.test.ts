import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { LocalMatch, type Difficulty } from "../src/localMatch.js";
import { CONFIG, TICKS_PER_SECOND } from "../src/game.js";

function withFirstServer<T>(side: "left" | "right", run: () => T): T {
  const original = Math.random;
  Math.random = () => side === "left" ? 0 : 0.9;
  try {
    return run();
  } finally {
    Math.random = original;
  }
}

describe("partidas locais", () => {
  it("controla as duas raquetes independentemente e permite o saque do jogador 2", () => {
    withFirstServer("right", () => {
      const match = new LocalMatch("local", ["Ana", "Bia"]);
      const initial = match.snapshot();
      assert.deepEqual(match.info().players.map((player) => player.name), ["Ana", "Bia"]);
      match.input("left", -1);
      match.input("right", 1);
      match.tick();
      const moved = match.snapshot();
      assert.ok(moved.paddles.left < initial.paddles.left);
      assert.ok(moved.paddles.right > initial.paddles.right);
      match.serve();
      assert.equal(match.snapshot().phase, "playing");
      assert.equal(match.info().log.at(-1)?.text, "Bia sacou");
    });
  });

  it("o bot saca sozinho e não aceita comandos para sua raquete", () => {
    withFirstServer("right", () => {
      const match = new LocalMatch("medio", ["Ana", "Bot"]);
      assert.deepEqual(match.info().players.map((player) => player.name), ["Ana", "Bot"]);
      match.input("right", 1);
      match.serve();
      assert.equal(match.snapshot().phase, "serving");
      const initial = match.snapshot().paddles.right;
      match.tick();
      assert.equal(match.snapshot().phase, "playing");
      assert.equal(match.snapshot().paddles.right, initial);
    });
  });

  it("sinaliza mudanças nos eventos sem sinalizar movimento comum", () => {
    withFirstServer("left", () => {
      const match = new LocalMatch("local", ["Ana", "Bia"]);
      match.input("left", 1);
      for (let i = 1; i < CONFIG.serveTimeoutSeconds * TICKS_PER_SECOND; i++) {
        assert.equal(match.tick(), false);
      }
      assert.equal(match.tick(), true);
      assert.equal(match.info().log.at(-1)?.text, "Saque automático de Ana");
    });
  });

  it("as dificuldades alteram a capacidade do bot acompanhar a bola", () => {
    const movements = (["facil", "medio", "dificil"] as Difficulty[]).map((difficulty) =>
      withFirstServer("left", () => {
        const match = new LocalMatch(difficulty, ["Ana", "Bot"]);
        const initial = match.snapshot().paddles.right;
        match.input("left", -1);
        for (let i = 0; i < 22; i++) match.tick();
        return initial - match.snapshot().paddles.right;
      }),
    );
    assert.ok(movements[0]! < movements[1]!);
    assert.ok(movements[1]! < movements[2]!);
  });
});
