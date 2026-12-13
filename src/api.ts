/** A non-2xx answer. `errors` holds per-field messages from validation. */
export class ApiError extends Error {
  readonly status: number;
  readonly errors: Record<string, string[]>;
  /** A stable name for the refusal, to choose the text shown; `message` is the server's own. */
  readonly code: string | undefined;
  /** Seconds to wait, when the server says so. */
  readonly retryAfter: number | undefined;

  constructor(
    status: number,
    message: string,
    errors: Record<string, string[]> = {},
    code?: string,
    retryAfter?: number,
  ) {
    super(message);
    this.code = code;
    this.retryAfter = retryAfter;
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}

export interface ApiClientOptions {
  /** The tenant's API origin, with an optional path prefix. */
  baseUrl: string;
  /** Read on every request, so a refreshed token is picked up. */
  token?: () => string | null | undefined;
  fetch?: typeof fetch;
}

export interface RequestOptions {
  body?: unknown;
  query?: Record<string, string | number | boolean | null | undefined>;
  signal?: AbortSignal;
}

export function createApiClient(options: ApiClientOptions) {
  const base = options.baseUrl.replace(/\/+$/, "");

  async function request<T>(method: string, path: string, init: RequestOptions = {}): Promise<T> {
    // Only paths: the token must never travel to a host taken from data.
    // Browsers drop tabs and newlines and read "\" as "/", so those can also name a host.
    if (!/^\/(?!\/)/.test(path) || /[\\\t\r\n]/.test(path)) {
      throw new TypeError(`API path must start with a single "/": ${path}`);
    }

    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(init.query ?? {})) {
      if (value !== undefined && value !== null) query.set(key, String(value));
    }

    const headers: Record<string, string> = { Accept: "application/json" };
    const token = options.token?.();
    if (token) headers.Authorization = `Bearer ${token}`;

    let body: string | FormData | undefined;
    if (init.body instanceof FormData) {
      body = init.body; // the browser sets the multipart boundary
    } else if (init.body !== undefined) {
      headers["Content-Type"] = "application/json";
      body = JSON.stringify(init.body);
    }

    const send = options.fetch ?? fetch;
    const response = await send(
      `${base}${path}${query.size ? `${path.includes("?") ? "&" : "?"}${query}` : ""}`,
      {
        method,
        headers,
        body,
        signal: init.signal,
      },
    );
    const text = await response.text();
    const data = parseJson(text);

    if (!response.ok) {
      const error = (data ?? {}) as {
        message?: string;
        errors?: Record<string, string[]>;
        code?: string;
      };
      const wait = Number(response.headers.get("Retry-After"));
      throw new ApiError(
        response.status,
        error.message ?? response.statusText,
        error.errors,
        error.code,
        wait > 0 ? wait : undefined,
      );
    }
    if (text !== "" && data === undefined) {
      throw new ApiError(response.status, "The server did not answer with JSON.");
    }

    return data as T;
  }

  return {
    get: <T>(path: string, init?: RequestOptions) => request<T>("GET", path, init),
    post: <T>(path: string, init?: RequestOptions) => request<T>("POST", path, init),
    put: <T>(path: string, init?: RequestOptions) => request<T>("PUT", path, init),
    patch: <T>(path: string, init?: RequestOptions) => request<T>("PATCH", path, init),
    delete: <T>(path: string, init?: RequestOptions) => request<T>("DELETE", path, init),
  };
}

function parseJson(text: string): unknown {
  if (text === "") return undefined;
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}
