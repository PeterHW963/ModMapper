// A shared HTTP helper for sending requests to Go
function readApiBaseURL(): string {
  const configuredBaseURL = import.meta.env.VITE_API_BASE_URL;

  if (
    typeof configuredBaseURL !== "string" ||
    configuredBaseURL.trim() === ""
  ) {
    throw new Error("VITE_API_BASE_URL must be configured");
  }

  return configuredBaseURL.trim().replace(/\/+$/, "");
}

const apiBaseURL = readApiBaseURL();

export class HttpError extends Error {
  readonly status: number;
  readonly code: string | undefined;
  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = "HttpError";
    this.status = status;
    this.code = code;
  }
}

export async function getJSON<T>(
  path: string,
  signal: AbortSignal,
): Promise<T> {
  const response = await fetch(`${apiBaseURL}${path}`, {
    signal,
    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    let code: string | undefined;

    try {
      const body: unknown = await response.json();

      if (typeof body === "object" && body !== null) {
        if ("error" in body && typeof body.error === "string") {
          message = body.error;
        }
        if ("code" in body && typeof body.code === "string") {
          code = body.code;
        }
      }
    } catch {
      // Keeps the fallback message for non-JSON errors.
    }

    throw new HttpError(message, response.status, code);
  }

  return response.json() as Promise<T>;
}
