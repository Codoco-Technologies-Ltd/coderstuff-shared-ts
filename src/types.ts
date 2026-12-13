/** `GET /health` */
export interface Health {
  status: "ok";
}

/** `GET /ready` (answers 503 with the same shape when a check fails) */
export interface Readiness {
  status: "ok" | "fail";
  checks: Record<"database" | "redis", "ok" | "fail">;
}

/** Money is a decimal string plus an ISO 4217 code. Never a number. */
export interface Money {
  amount: string;
  currency: string;
}
