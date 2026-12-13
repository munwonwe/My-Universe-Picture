import { useEffect, useRef, useState } from "react";
import { siteKey, turnstileAction } from "./api.ts";

type WidgetOptions = {
  sitekey: string;
  action: string;
  theme: "dark";
  size: "compact";
  retry: "never";
  "refresh-expired": "never";
  "refresh-timeout": "never";
  callback: (token: string) => void;
  "expired-callback": () => void;
  "error-callback": () => boolean;
  "timeout-callback": () => void;
};
type Turnstile = {
  ready(callback: () => void): void;
  render(element: HTMLElement, options: WidgetOptions): string;
  reset(widget: string): void;
  remove(widget: string): void;
};
declare global {
  interface Window {
    turnstile?: Turnstile;
  }
}

let scriptPromise: Promise<Turnstile> | undefined;
function loadTurnstile(): Promise<Turnstile> {
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src =
        "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      const timer = window.setTimeout(fail, 15_000);
      function fail() {
        clearTimeout(timer);
        script.remove();
        reject(new Error("Turnstile script unavailable"));
      }
      script.onerror = fail;
      script.onload = () => {
        const api = window.turnstile;
        if (!api) return fail();
        api.ready(() => {
          clearTimeout(timer);
          resolve(api);
        });
      };
      document.head.append(script);
    });
    void scriptPromise.catch(() => {
      scriptPromise = undefined;
    });
  }
  return scriptPromise;
}

type Challenge = "loading" | "waiting" | "ready" | "expired" | "error";

export function useTurnstile(enabled: boolean) {
  const host = useRef<HTMLDivElement>(null);
  const widget = useRef<{ api: Turnstile; id: string } | null>(null);
  const token = useRef("");
  const [status, setStatus] = useState<Challenge>("loading");
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    if (!enabled) return;
    let active = true;
    function update(next: Challenge, value = "") {
      if (!active) return;
      token.current = value;
      setStatus(next);
    }
    void loadTurnstile()
      .then((api) => {
        if (!active || !host.current) return;
        update("waiting");
        const id = api.render(host.current, {
          sitekey: siteKey,
          action: turnstileAction,
          theme: "dark",
          size: "compact",
          retry: "never",
          "refresh-expired": "never",
          "refresh-timeout": "never",
          callback: (value) => update(value ? "ready" : "error", value),
          "expired-callback": () => update("expired"),
          "error-callback": () => {
            update("error");
            return true;
          },
          "timeout-callback": () => update("expired"),
        });
        widget.current = { api, id };
      })
      .catch(() => update("error"));
    return () => {
      active = false;
      token.current = "";
      if (widget.current) widget.current.api.remove(widget.current.id);
      widget.current = null;
    };
  }, [enabled, revision]);

  function reset() {
    token.current = "";
    if (!widget.current) {
      setStatus("loading");
      setRevision((value) => value + 1);
      return;
    }
    setStatus("waiting");
    try {
      widget.current.api.reset(widget.current.id);
    } catch {
      setStatus("loading");
      setRevision((value) => value + 1);
    }
  }

  function consume() {
    const value = token.current;
    token.current = "";
    setStatus("waiting");
    return value;
  }
  return { host, status, reset, consume };
}
