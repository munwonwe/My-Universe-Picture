import { useEffect, useRef, useState, type FormEvent } from "react";
import { Copy, Send, Sparkles } from "lucide-react";
import { PageHeading } from "../components/Frame.tsx";
import {
  allowedOrigin,
  askAttic,
  maxQuestionLength,
} from "../features/chat/api.ts";
import { AnswerMarkdown } from "../features/chat/AnswerMarkdown.tsx";
import {
  appendExchange,
  emptyHistory,
  loadHistory,
  saveHistory,
  type History,
} from "../features/chat/history.ts";
import { useTurnstile } from "../features/chat/turnstile.ts";
import "../styles/chat.css";

export default function Chat() {
  const enabled = window.location.origin === allowedOrigin;
  const challenge = useTurnstile(enabled);
  const [history, setHistory] = useState(loadHistory);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [storageError, setStorageError] = useState(false);
  const activeRequest = useRef<AbortController | null>(null);
  const log = useRef<HTMLDivElement>(null);
  const exchanges =
    history.threads.find((thread) => thread.id === history.activeId)
      ?.exchanges ?? [];

  useEffect(
    () => () => {
      activeRequest.current?.abort();
    },
    [],
  );
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [pending, history]);

  function updateHistory(next: History) {
    setHistory(next);
    const saved = saveHistory(next);
    setStorageError(!saved);
    return saved;
  }

  function changeThread(id: string | null) {
    updateHistory({ ...history, activeId: id });
    setDraft("");
    setError("");
    setNotice("");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const question = draft.trim();
    if (
      !enabled ||
      activeRequest.current ||
      !question ||
      question.length > maxQuestionLength ||
      challenge.status !== "ready"
    )
      return;
    const token = challenge.consume();
    if (!token) {
      challenge.reset();
      return;
    }

    const controller = new AbortController();
    activeRequest.current = controller;
    setPending(question);
    setError("");
    setNotice("");
    try {
      const answer = await askAttic(question, token, controller.signal);
      if (controller.signal.aborted) return;
      updateHistory(appendExchange(history, { question, answer }));
      setDraft("");
    } catch (failure) {
      if (!controller.signal.aborted) {
        setError(
          failure instanceof Error
            ? failure.message
            : "답변을 받지 못했습니다.",
        );
      }
    } finally {
      activeRequest.current = null;
      if (!controller.signal.aborted) {
        setPending("");
        challenge.reset();
      }
    }
  }

  async function copy(answer: string) {
    try {
      await navigator.clipboard.writeText(answer);
      setNotice("답변을 복사했습니다.");
    } catch {
      setNotice(
        "클립보드에 복사할 수 없습니다. 답변을 직접 선택해 복사해 주세요.",
      );
    }
  }

  return (
    <>
      <PageHeading
        label="ATTIC AI"
        title="다락방 AI"
        description="궁금한 것을 물어보세요."
      />
      <section
        className="panel content-panel chat-panel"
        aria-label="Attic AI 채팅"
      >
        <div className="chat-toolbar actions">
          <button
            type="button"
            disabled={!!pending}
            onClick={() => changeThread(null)}
          >
            새 대화
          </button>
          <select
            aria-label="저장된 대화"
            disabled={!!pending}
            value={history.activeId ?? ""}
            onChange={(event) => changeThread(event.target.value || null)}
          >
            <option value="">새 대화</option>
            {history.threads.map((thread) => (
              <option key={thread.id} value={thread.id}>
                {thread.exchanges[0].question.slice(0, 42)}
              </option>
            ))}
          </select>
          <button
            type="button"
            disabled={!!pending || (!history.threads.length && !storageError)}
            onClick={() => {
              if (
                !window.confirm("이 브라우저에 저장된 모든 대화를 삭제할까요?")
              )
                return;
              if (updateHistory(emptyHistory))
                setNotice("저장된 대화를 삭제했습니다.");
              else setNotice("");
              setDraft("");
              setError("");
            }}
          >
            기록 삭제
          </button>
        </div>
        <p className="muted chat-hint">
          대화는 이 브라우저에 저장됩니다. AI는 이전 메시지를 기억하지 않으며,
          전송할 때 현재 질문만 서버로 보냅니다.
        </p>
        {storageError && (
          <p role="alert" className="notice">
            브라우저 저장소를 수정할 수 없습니다. 기록이 저장되거나 삭제되지
            않았을 수 있습니다.
          </p>
        )}
        <div
          className="chat-log"
          ref={log}
          role="log"
          aria-label="대화 기록"
          tabIndex={0}
        >
          {!exchanges.length && !pending && (
            <p className="muted chat-empty">
              <Sparkles size={17} /> 질문을 보내 대화를 시작하세요.
            </p>
          )}
          {exchanges.map(({ question, answer }, index) => (
            <div className="chat-exchange" key={index}>
              <article
                className="chat-message chat-question"
                aria-label="나의 질문"
              >
                <strong>나</strong>
                <p>{question}</p>
              </article>
              <article className="chat-message" aria-label="Attic AI 답변">
                <div className="chat-answer-heading">
                  <strong>Attic AI</strong>
                  <button type="button" onClick={() => void copy(answer)}>
                    <Copy size={14} /> 답변 복사
                  </button>
                </div>
                <AnswerMarkdown answer={answer} />
              </article>
            </div>
          ))}
          {pending && (
            <div className="chat-exchange">
              <article
                className="chat-message chat-question"
                aria-label="나의 질문"
              >
                <strong>나</strong>
                <p>{pending}</p>
              </article>
              <p className="chat-message chat-loading" role="status">
                답변을 만드는 중<span aria-hidden="true">…</span>
              </p>
            </div>
          )}
        </div>
        <p role="status" className="chat-feedback">
          {notice}
        </p>
        {error && (
          <p role="alert" className="notice">
            {error}
          </p>
        )}
        <form className="chat-form" onSubmit={(event) => void submit(event)}>
          <label htmlFor="chat-question">질문</label>
          <textarea
            id="chat-question"
            rows={3}
            maxLength={maxQuestionLength}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            readOnly={!!pending}
            aria-describedby="chat-count"
            placeholder="질문을 입력하세요."
          />
          <div className="chat-controls">
            <span id="chat-count" className="muted">
              {draft.length} / {maxQuestionLength}자
            </span>
            <button
              className="primary"
              type="submit"
              disabled={
                !enabled ||
                challenge.status !== "ready" ||
                !!pending ||
                !draft.trim()
              }
            >
              <Send size={15} /> 전송
            </button>
          </div>
          {enabled ? (
            <div className="chat-verification">
              <div ref={challenge.host} />
              {challenge.status === "loading" && (
                <p role="status">보안 인증을 불러오는 중입니다.</p>
              )}
              {challenge.status === "ready" && (
                <p role="status">보안 인증 완료</p>
              )}
              {(challenge.status === "expired" ||
                challenge.status === "timeout" ||
                challenge.status === "error") && (
                <p role="alert">
                  {challenge.status === "expired"
                    ? "보안 인증이 만료되었습니다."
                    : challenge.status === "timeout"
                      ? "보안 인증 시간이 초과되었습니다."
                      : "보안 인증을 완료하지 못했습니다."}
                  {challenge.errorCode && (
                    <>
                      {" "}
                      (오류 코드: <code>{challenge.errorCode}</code>)
                    </>
                  )}{" "}
                  <button
                    type="button"
                    disabled={!!pending}
                    onClick={challenge.reset}
                  >
                    인증 다시 시도
                  </button>
                </p>
              )}
            </div>
          ) : (
            <p className="muted chat-hint">
              질문 전송은{" "}
              <a href="https://munwonwe.github.io/My-Universe-Picture/#/chat">
                운영 사이트
              </a>
              에서만 가능합니다. 이 주소는 서버의 허용 출처에 포함되지 않습니다.
            </p>
          )}
        </form>
      </section>
    </>
  );
}
