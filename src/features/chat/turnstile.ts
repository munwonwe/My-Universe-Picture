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
  "error-callback": (code: string) => boolean;
  "timeout-callback": () => void;
};
type Turnstile = {
  render(element: HTMLElement, options: WidgetOptions): string;
  reset(widget: string): void;
  remove(widget: string): void;
};
declare global {
  interface Window {
    turnstile?: Turnstile;
    [callback: `atticTurnstileLoaded${number}`]: (() => void) | undefined;
  }
}

type LoadErrorCode =
  "SCRIPT_LOAD_FAILED" | "SCRIPT_LOAD_TIMEOUT" | "API_UNAVAILABLE";

class TurnstileLoadError extends Error {
  constructor(readonly code: LoadErrorCode) {
    super(code);
  }
}

let nextAttempt = 0;
let scriptPromise: Promise<Turnstile> | undefined;

function loadTurnstile(): Promise<Turnstile> {
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const callbackName = `atticTurnstileLoaded${++nextAttempt}` as const;
      const script = document.createElement("script");
      const url = new URL(
        "https://challenges.cloudflare.com/turnstile/v0/api.js",
      );
      url.searchParams.set("onload", callbackName);
      url.searchParams.set("render", "explicit");
      script.src = url.href;
      script.async = true;

      const timer = window.setTimeout(
        () => fail("SCRIPT_LOAD_TIMEOUT"),
        15_000,
      );
      function cleanup() {
        clearTimeout(timer);
        delete window[callbackName];
        script.onerror = null;
      }
      function fail(code: LoadErrorCode) {
        cleanup();
        script.remove();
        reject(new TurnstileLoadError(code));
      }

      // Cloudflare calls this global after initialization, even with an async script.
      window[callbackName] = () => {
        const api = window.turnstile;
        if (!api || typeof api.render !== "function")
          return fail("API_UNAVAILABLE");
        cleanup();
        resolve(api);
      };
      script.onerror = () => fail("SCRIPT_LOAD_FAILED");
      document.head.append(script);
    });
    void scriptPromise.catch(() => {
      scriptPromise = undefined;
    });
  }
  return scriptPromise;
}

type Challenge =
  "loading" | "waiting" | "ready" | "expired" | "timeout" | "error";

export function useTurnstile(enabled: boolean) {
  const host = useRef<HTMLDivElement>(null);
  const widget = useRef<{ api: Turnstile; id: string } | null>(null);
  const token = useRef("");
  const [challenge, setChallenge] = useState<{
    status: Challenge;
    errorCode?: string;
  }>({ status: "loading" });
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    if (!enabled) return;
    let active = true;
    function update(next: Challenge, value = "", errorCode?: string) {
      if (!active) return;
      token.current = value;
      setChallenge({ status: next, errorCode });
    }
    void loadTurnstile()
      .then((api) => {
        if (!active || !host.current || widget.current) return;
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
          "error-callback": (code) => {
            if (active) console.error("[Attic AI] Turnstile error code:", code);
            update("error", "", code);
            return true;
          },
          "timeout-callback": () => update("timeout"),
        });
        widget.current = { api, id };
      })
      .catch((error: unknown) =>
        update(
          "error",
          "",
          error instanceof TurnstileLoadError
            ? error.code
            : "WIDGET_INIT_FAILED",
        ),
      );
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
      setChallenge({ status: "loading" });
      setRevision((value) => value + 1);
      return;
    }
    setChallenge({ status: "waiting" });
    try {
      widget.current.api.reset(widget.current.id);
    } catch {
      setChallenge({ status: "loading" });
      setRevision((value) => value + 1);
    }
  }

  function consume() {
    const value = token.current;
    token.current = "";
    setChallenge({ status: "waiting" });
    return value;
  }
  return { host, ...challenge, reset, consume };
}
