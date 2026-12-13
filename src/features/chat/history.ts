import { maxQuestionLength } from "./api.ts";

type Exchange = { question: string; answer: string };
type Thread = { id: string; exchanges: Exchange[] };
export type History = { activeId: string | null; threads: Thread[] };
const historyKey = "rainy-attic-picture.chat.v1";
const threadLimit = 10;
const exchangeLimit = 30;
export const emptyHistory: History = { activeId: null, threads: [] };

export function loadHistory(): History {
  try {
    const value = JSON.parse(localStorage.getItem(historyKey) ?? "null");
    if (Array.isArray(value?.threads)) {
      const threads: Thread[] = value.threads
        .slice(0, threadLimit)
        .filter(
          (thread: Thread | null) =>
            typeof thread?.id === "string" && Array.isArray(thread.exchanges),
        )
        .map((thread: Thread) => ({
          id: thread.id,
          exchanges: thread.exchanges
            .slice(-exchangeLimit)
            .filter(
              (entry) =>
                !!entry &&
                typeof entry.question === "string" &&
                entry.question.trim().length > 0 &&
                entry.question.length <= maxQuestionLength &&
                typeof entry.answer === "string" &&
                entry.answer.trim().length > 0,
            ),
        }))
        .filter((thread: Thread) => thread.exchanges.length > 0);
      return {
        threads,
        activeId: threads.some((thread) => thread.id === value.activeId)
          ? value.activeId
          : null,
      };
    }
  } catch {
    // Storage may be unavailable.
  }
  return emptyHistory;
}

export function saveHistory(history: History): boolean {
  try {
    if (history.threads.length)
      localStorage.setItem(historyKey, JSON.stringify(history));
    else localStorage.removeItem(historyKey);
    return true;
  } catch {
    return false;
  }
}

export function appendExchange(history: History, exchange: Exchange): History {
  const id = history.activeId ?? crypto.randomUUID();
  const existing = history.threads.find((thread) => thread.id === id);
  const thread = {
    id,
    exchanges: [...(existing?.exchanges ?? []), exchange].slice(-exchangeLimit),
  };
  return {
    activeId: id,
    threads: [
      thread,
      ...history.threads.filter((previous) => previous.id !== id),
    ].slice(0, threadLimit),
  };
}
