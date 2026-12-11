import {
  CloudRain,
  Headphones,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useOutletContext } from "react-router-dom";
import { data } from "../content.ts";
import type { Site } from "./Frame.tsx";
export function RainPlayer() {
  const { audio, preferences } = useOutletContext<Site>();
  const { playing, pending, error, toggle } = audio;
  const { muted, volume, patch } = preferences;
  const track = data.audio[0];
  return (
    <section className="panel player" id="rain-player">
      <div className="panel-label">
        <Headphones size={15} />
        <h2>다락방 소리</h2>
      </div>
      {track ? (
        <>
          <div className="track">
            <span className="track-art">
              <CloudRain size={21} />
            </span>
            <span>
              <strong>{track.name}</strong>
              <small>{track.caption}</small>
            </span>
            <button
              className="play"
              onClick={() => void toggle()}
              disabled={pending}
              aria-label={playing ? "빗소리 일시정지" : "빗소리 재생"}
            >
              {playing ? <Pause size={17} /> : <Play size={17} />}
            </button>
          </div>
          <div className="volume">
            <button
              onClick={() => patch({ muted: !muted })}
              aria-label={muted ? "음소거 해제" : "음소거"}
            >
              {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
            </button>
            <input
              type="range"
              min="0"
              max="100"
              value={volume}
              onChange={(e) => patch({ volume: Number(e.target.value) })}
              aria-label="볼륨"
            />
            <span>{muted ? 0 : volume}%</span>
          </div>
          {error && <p role="alert">{error}</p>}
        </>
      ) : (
        <p className="muted">환경음이 꺼져 있습니다.</p>
      )}
    </section>
  );
}
