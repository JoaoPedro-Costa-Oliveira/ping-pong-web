import { useState, type FormEvent } from "react";
import type { LocalMode } from "../../../server/src/localMatch";

export function ModeMenu({ onOnline, onStart }: {
  onOnline(): void;
  onStart(mode: LocalMode, names: [string, string]): void;
}) {
  const [choosingDifficulty, setChoosingDifficulty] = useState(false);
  const [selectedMode, setSelectedMode] = useState<LocalMode | null>(null);
  const [firstName, setFirstName] = useState("");
  const [secondName, setSecondName] = useState("");
  const [error, setError] = useState("");

  function startGame(event: FormEvent) {
    event.preventDefault();
    if (!selectedMode) return;
    const first = firstName.replace(/\s+/g, " ").trim();
    const second = secondName.replace(/\s+/g, " ").trim();
    if (!first || (selectedMode === "local" && !second)) {
      setError("Informe o nome de cada jogador.");
      return;
    }
    onStart(selectedMode, [first, selectedMode === "local" ? second : "Bot"]);
  }

  return (
    <main className="lobby">
      <header className="lobby-header">
        <h1>🏓 Pong</h1>
        <p>Escolha como você quer jogar.</p>
      </header>
      <section className="card">
        {selectedMode ? (
          <form className="lobby-action" onSubmit={startGame}>
            <h2>{selectedMode === "local" ? "Nomes dos jogadores" : "Seu nome"}</h2>
            <label className="field">
              <span>{selectedMode === "local" ? "Jogador 1" : "Seu nome"}</span>
              <input value={firstName} maxLength={16} required autoFocus onChange={(event) => {
                setFirstName(event.target.value);
                setError("");
              }} />
            </label>
            {selectedMode === "local" && (
              <label className="field">
                <span>Jogador 2</span>
                <input value={secondName} maxLength={16} required onChange={(event) => {
                  setSecondName(event.target.value);
                  setError("");
                }} />
              </label>
            )}
            {error && <p className="error" role="alert">{error}</p>}
            <button type="submit" className="btn btn-primary">Começar partida</button>
            <button type="button" className="btn btn-ghost" onClick={() => {
              setSelectedMode(null);
              setError("");
            }}>Voltar</button>
          </form>
        ) : choosingDifficulty ? (
          <>
            <h2>Escolha a dificuldade</h2>
            <button type="button" className="btn btn-primary" onClick={() => setSelectedMode("facil")}>Fácil</button>
            <button type="button" className="btn btn-primary" onClick={() => setSelectedMode("medio")}>Médio</button>
            <button type="button" className="btn btn-primary" onClick={() => setSelectedMode("dificil")}>Difícil</button>
            <button type="button" className="btn btn-ghost" onClick={() => setChoosingDifficulty(false)}>Voltar</button>
          </>
        ) : (
          <>
            <h2>Modo de jogo</h2>
            <button type="button" className="btn btn-primary" onClick={() => setSelectedMode("local")}>Jogar local</button>
            <button type="button" className="btn btn-secondary" onClick={onOnline}>Jogar online</button>
            <button type="button" className="btn btn-primary" onClick={() => setChoosingDifficulty(true)}>Jogar contra o bot</button>
          </>
        )}
      </section>
    </main>
  );
}
