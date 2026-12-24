import { fullApiAvailable, localApiUrl, requestSignal } from './local-api';
export const accountAvailable = fullApiAvailable;

export class ApiError extends Error {
  constructor(message: string, public status: number, public retryAfter?: number) { super(message); }
}

export async function accountRequest(path: string, method = "GET", body?: object, signal?: AbortSignal) {
  if (!accountAvailable()) throw new Error("Member access is unavailable at this address.");
  const pending = requestSignal(signal);
  try {
    const response = await fetch(localApiUrl(`/auth${path}`), {
      method, signal: pending.signal, credentials: "include", cache: "no-store", referrerPolicy: "no-referrer",
      headers: { "Content-Type": "application/json", "X-WisConnect-Request": "1" },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (response.status >= 500) throw new ApiError("The account service is unavailable. Please try again in a moment.", response.status);
    const data = response.status === 204 ? null : await response.json();
    if (!response.ok) {
      const retry = Number(response.headers.get("Retry-After"));
      throw new ApiError(data.detail || "Something went wrong. Please try again.", response.status, Number.isFinite(retry) && retry > 0 ? Math.min(retry, 3600) : undefined);
    }
    return data;
  } catch (err) {
    if (signal?.aborted || err instanceof ApiError) throw err;
    throw new Error("The account service is unavailable. Please try again in a moment.");
  } finally {
    pending.dispose();
  }
}
