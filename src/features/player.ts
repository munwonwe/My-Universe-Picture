import { useEffect, useRef, useState } from "react";
import { createRain } from "./rain.ts";

export function useRainPlayer(level: number) {
  const track = useRef<Awaited<ReturnType<typeof createRain>> | undefined>(
    undefined,
  );
  const [playing, setPlaying] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  useEffect(
    () => () => {
      track.current?.stop();
    },
    [],
  );
  useEffect(() => {
    track.current?.volume(level);
  }, [level]);
  async function toggle() {
    setPending(true);
    setError("");
    try {
      if (!track.current) track.current = await createRain(level);
      else if (playing) await track.current.pause();
      else await track.current.resume();
      setPlaying(!playing);
    } catch {
      setError("소리를 재생할 수 없습니다.");
    } finally {
      setPending(false);
    }
  }
  return { playing, pending, error, toggle };
}
