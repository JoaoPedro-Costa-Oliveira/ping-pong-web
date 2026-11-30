import { CONFIG, PongGame } from "./game.js";
import type { Direction, GameSnapshot, LogEntry, PointRecord, RoomInfo, Side } from "./protocol.js";

export type Difficulty = "facil" | "medio" | "dificil";
export type LocalMode = "local" | Difficulty;

const BOT_SETTINGS: Record<Difficulty, { interval: number; movement: number }> = {
  facil: { interval: 30, movement: 0.4 },
  medio: { interval: 12, movement: 0.7 },
  dificil: { interval: 3, movement: 1 },
};

export class LocalMatch {
  private game = new PongGame();
  private history: PointRecord[] = [];
  private log: LogEntry[] = [];
  private logId = 0;
  private ticks = 0;
  private botTarget = CONFIG.height / 2;

  constructor(readonly mode: LocalMode, private readonly names: [string, string]) {
    this.addLog("Partida iniciada");
  }

  private name(side: Side): string {
    return this.names[side === "left" ? 0 : 1];
  }

  private addLog(text: string): void {
    this.log = [...this.log.slice(-7), { id: ++this.logId, text }];
  }

  input(side: Side, direction: Direction): void {
    if (side === "left" || this.mode === "local") this.game.setInput(side, direction);
  }

  serve(): void {
    if (this.mode !== "local" && this.game.servingSide === "right") return;
    if (this.game.serve(this.game.servingSide)) this.addLog(`${this.name(this.game.servingSide)} sacou`);
  }

  tick(): boolean {
    this.ticks++;
    if (this.mode !== "local") {
      const settings = BOT_SETTINGS[this.mode];
      if (this.game.phase === "serving" && this.game.servingSide === "right") {
        this.game.serve("right");
      }
      if (this.ticks % settings.interval === 0) this.botTarget = this.game.ball.y;
      const delta = this.botTarget - this.game.paddles.right.centerY;
      const moving = this.ticks % 10 < settings.movement * 10;
      this.game.setInput("right", !moving || Math.abs(delta) < 6 ? 0 : delta < 0 ? -1 : 1);
    }

    const events = this.game.tick();
    for (const event of events) {
      if (event.type === "point") {
        const scorerName = this.name(event.scorer);
        this.history = [...this.history, {
          number: this.history.length + 1,
          scorer: event.scorer,
          scorerName,
          left: event.scores.left,
          right: event.scores.right,
        }];
        this.addLog(`Ponto de ${scorerName} (${event.scores.left} x ${event.scores.right})`);
      } else if (event.type === "finished") {
        this.addLog(`${this.name(event.winner)} venceu a partida!`);
      } else {
        this.addLog(`Saque automático de ${this.name(event.side)}`);
      }
    }
    return events.length > 0;
  }

  snapshot(): GameSnapshot {
    return { ...this.game.snapshot(), phase: this.game.phase };
  }

  info(): RoomInfo {
    const snapshot = this.snapshot();
    return {
      code: "",
      phase: snapshot.phase,
      players: (["left", "right"] as const).map((side) => ({
        side,
        name: this.name(side),
        connected: true,
        score: snapshot.scores[side],
      })),
      serving: snapshot.serving,
      winner: this.game.winner,
      rematchVotes: [],
      history: this.history,
      log: this.log,
      config: CONFIG,
    };
  }
}
