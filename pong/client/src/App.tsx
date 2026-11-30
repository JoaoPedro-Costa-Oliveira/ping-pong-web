import { useState } from "react";
import { GameScreen } from "./components/GameScreen";
import { Lobby } from "./components/Lobby";
import { LocalGame } from "./components/LocalGame";
import { ModeMenu } from "./components/ModeMenu";
import { useGame } from "./hooks/useGame";
import type { LocalMode } from "../../server/src/localMatch";

export function App() {
  const [mode, setMode] = useState<"menu" | "online" | LocalMode>("menu");
  const [names, setNames] = useState<[string, string]>(["", ""]);
  const game = useGame(mode === "online");
  const { session, room, snapshot } = game;

  if (session && room && snapshot) {
    return <GameScreen game={game} room={room} snapshot={snapshot} mySide={session.side} />;
  }

  if (mode === "menu") {
    return <ModeMenu onOnline={() => setMode("online")} onStart={(nextMode, playerNames) => {
      setNames(playerNames);
      setMode(nextMode);
    }} />;
  }

  if (mode !== "online") {
    return <LocalGame mode={mode} names={names} onLeave={() => setMode("menu")} />;
  }

  return (
    <Lobby
      connected={game.connected}
      busy={game.busy}
      error={game.error}
      onCreate={game.createRoom}
      onJoin={game.joinRoom}
      onTyping={game.clearError}
      onBack={() => { game.clearError(); setMode("menu"); }}
    />
  );
}
