import { useCallback, useEffect, useState } from "react";
import { data } from "../content.ts";

type Preferences = {
  skin: string;
  motion: boolean;
  lights: boolean;
  volume: number;
  muted: boolean;
  saved: string[];
  recent: string[];
};
const key = "rainy-attic-picture.preferences.v1";
const defaults: Preferences = {
  skin: data.settings.theme,
  motion: true,
  lights: true,
  volume: 65,
  muted: false,
  saved: [],
  recent: [],
};
function load(): Preferences {
  try {
    const value = JSON.parse(localStorage.getItem(key) ?? "{}") ?? {};
    return {
      skin: data.themes.some((x) => x.id === value.skin)
        ? value.skin
        : defaults.skin,
      motion:
        typeof value.motion === "boolean" ? value.motion : defaults.motion,
      lights:
        typeof value.lights === "boolean" ? value.lights : defaults.lights,
      volume: Number.isFinite(value.volume)
        ? Math.min(100, Math.max(0, value.volume))
        : defaults.volume,
      muted: value.muted === true,
      saved: Array.isArray(value.saved)
        ? data.posts.filter((p) => value.saved.includes(p.id)).map((p) => p.id)
        : [],
      recent: Array.isArray(value.recent)
        ? [...new Set<unknown>(value.recent)]
            .filter((id): id is string => data.posts.some((p) => p.id === id))
            .slice(0, 8)
        : [],
    };
  } catch {
    return defaults;
  }
}
export function usePreferences() {
  const [value, set] = useState(load);
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* Storage may be disabled. */
    }
  }, [value]);
  const remember = useCallback(
    (id: string) =>
      set((previous) => ({
        ...previous,
        recent: [id, ...previous.recent.filter((item) => item !== id)].slice(
          0,
          8,
        ),
      })),
    [],
  );
  return {
    ...value,
    patch: (patch: Partial<Preferences>) =>
      set((previous) => ({ ...previous, ...patch })),
    reset: () =>
      set((previous) => ({
        ...defaults,
        saved: previous.saved,
        recent: previous.recent,
      })),
    bookmark: (id: string) =>
      set((previous) => ({
        ...previous,
        saved: previous.saved.includes(id)
          ? previous.saved.filter((item) => item !== id)
          : [...previous.saved, id],
      })),
    remember,
  };
}
