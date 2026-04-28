import type {
  SessionStepResponse,
  SessionResultResponse,
} from "./types";

const BASE = process.env.NEXT_PUBLIC_API_URL;

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(body || res.statusText);
  }
  return res.json() as Promise<T>;
}

export function startSession(declared_level: number): Promise<SessionStepResponse> {
  return request("/sessions", {
    method: "POST",
    body: JSON.stringify({ declared_level }),
  });
}

export function submitAnswer(
  sessionId: string,
  question_id: number,
  passed: boolean
): Promise<SessionStepResponse> {
  return request(`/sessions/${sessionId}/answers`, {
    method: "POST",
    body: JSON.stringify({ question_id, passed }),
  });
}

export function getResult(sessionId: string): Promise<SessionResultResponse> {
  return request(`/sessions/${sessionId}/result`);
}
