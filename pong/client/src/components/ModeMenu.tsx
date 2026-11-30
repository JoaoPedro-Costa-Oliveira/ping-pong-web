import { useState } from "react";
import type { Difficulty } from "../../../server/src/localMatch";

export function ModeMenu({ onOnline, onLocal, onBot }: {
  onOnline(): void;
  onLocal(): void;
  onBot(difficulty: Difficulty): void;
}) {
  const [choosingDifficulty, setChoosingDifficulty] = useState(false);

  return (
    <main className="lobby">
      <header className="lobby-header">
        <h1>🏓 Pong</h1>
        <p>Escolha como você quer jogar.</p>
      </header>
      <section className="card">
        {choosingDifficulty ? (
          <>
            <h2>Escolha a dificuldade</h2>
            <button type="button" className="btn btn-primary" onClick={() => onBot("facil")}>Fácil</button>
            <button type="button" className="btn btn-primary" onClick={() => onBot("medio")}>Médio</button>
            <button type="button" className="btn btn-primary" onClick={() => onBot("dificil")}>Difícil</button>
            <button type="button" className="btn btn-ghost" onClick={() => setChoosingDifficulty(false)}>Voltar</button>
          </>
        ) : (
          <>
            <h2>Modo de jogo</h2>
            <button type="button" className="btn btn-primary" onClick={onLocal}>Jogar local</button>
            <button type="button" className="btn btn-secondary" onClick={onOnline}>Jogar online</button>
            <button type="button" className="btn btn-primary" onClick={() => setChoosingDifficulty(true)}>Jogar contra o bot</button>
          </>
        )}
      </section>
    </main>
  );
}
