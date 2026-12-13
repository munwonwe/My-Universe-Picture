export const maxQuestionLength = 1000;
export const allowedOrigin = "https://munwonwe.github.io";
export const chatEndpoint = "https://attic-ai.munwonwe.workers.dev/chat";
export const turnstileAction = "attic_chat";
export const siteKey =
  import.meta.env.VITE_ATTIC_TURNSTILE_SITE_KEY?.trim() ||
  "0x4AAAAAAGthUwHwd6Iha-NT";

const statusMessages: Record<number, string> = {
  400: "질문을 처리할 수 없습니다. 내용과 글자 수를 확인해 주세요.",
  403: "보안 인증이 거부되었습니다. 인증을 다시 완료한 뒤 보내 주세요.",
  429: "요청이 너무 많습니다. 잠시 후 다시 보내 주세요.",
  502: "AI 서버가 답변하지 못했습니다. 잠시 후 다시 보내 주세요.",
};

export async function askAttic(
  message: string,
  turnstileToken: string,
  signal: AbortSignal,
) {
  let response: Response;
  const timeout = AbortSignal.timeout(45_000);
  try {
    response = await fetch(chatEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "omit",
      body: JSON.stringify({ message, turnstileToken }),
      signal: AbortSignal.any([signal, timeout]),
    });
  } catch (error) {
    if (signal.aborted) throw error;
    throw new Error(
      timeout.aborted
        ? "답변 시간이 초과되었습니다. 잠시 후 다시 보내 주세요."
        : "서버에 연결할 수 없습니다. 인터넷 연결을 확인한 뒤 다시 보내 주세요.",
    );
  }
  if (!response.ok) {
    throw new Error(
      Object.hasOwn(statusMessages, response.status)
        ? statusMessages[response.status]
        : "답변을 받지 못했습니다. 잠시 후 다시 보내 주세요.",
    );
  }

  try {
    const { answer } = await response.json();
    if (typeof answer !== "string" || !answer.trim())
      throw new Error("Empty answer");
    return answer as string;
  } catch (error) {
    if (signal.aborted) throw error;
    if (timeout.aborted)
      throw new Error("답변 시간이 초과되었습니다. 잠시 후 다시 보내 주세요.");
    throw new Error("응답 형식이 올바르지 않습니다. 잠시 후 다시 보내 주세요.");
  }
}
