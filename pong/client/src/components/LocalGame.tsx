import { useCallback, useEffect, useState } from "react";
import { TICKS_PER_SECOND } from "../../../server/src/game";
import type { Direction, Side } from "../../../server/src/protocol";
import { LocalMatch, type LocalMode } from "../../../server/src/localMatch";
import { GameScreen } from "./GameScreen";

export function LocalGame({ mode, names, onLeave }: { mode: LocalMode; names: [string, string]; onLeave(): void }) {
  const [match] = useState(() => ({ current: new LocalMatch(mode, names) }));
  const [state, setState] = useState(() => ({ room: match.current.info(), snapshot: match.current.snapshot() }));

  const update = useCallback(() => {
    setState({ room: match.current.info(), snapshot: match.current.snapshot() });
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      match.current.tick();
      update();
    }, 1000 / TICKS_PER_SECOND);
    return () => clearInterval(timer);
  }, [update]);

  const sendInput = useCallback((direction: Direction, side: Side = "left") => {
    match.current.input(side, direction);
  }, []);
  const serve = useCallback(() => {
    match.current.serve();
    update();
  }, [update]);
  const rematch = useCallback(() => {
    match.current = new LocalMatch(mode, names);
    update();
  }, [mode, names, update]);

  return (
    <GameScreen
      game={{ connected: true, sendInput, serve, rematch, leaveRoom: onLeave }}
      room={state.room}
      snapshot={state.snapshot}
      mySide="left"
      localMode={mode}
    />
  );
}
