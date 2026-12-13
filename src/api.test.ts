import assert from "node:assert/strict";
import { test } from "node:test";
import { ApiError, createApiClient } from "./api.ts";

function fake(status: number, body: string) {
  const calls: { url: string; init: RequestInit }[] = [];
  const send = (async (url: string, init: RequestInit) => {
    calls.push({ url, init });
    return new Response(status === 204 ? null : body, { status });
  }) as typeof fetch;
  return {
    calls,
    client: createApiClient({ baseUrl: "https://acme.test/api/", token: () => "t1", fetch: send }),
  };
}

test("builds the URL, sends the token and JSON, skips empty query values", async () => {
  const { calls, client } = fake(200, '{"id":1}');
  assert.deepEqual(
    await client.post("/employees", { body: { name: "A" }, query: { page: 1, q: null } }),
    { id: 1 },
  );
  assert.equal(calls[0]?.url, "https://acme.test/api/employees?page=1");
  assert.deepEqual(calls[0]?.init.headers, {
    Accept: "application/json",
    Authorization: "Bearer t1",
    "Content-Type": "application/json",
  });
  assert.equal(calls[0]?.init.body, '{"name":"A"}');
});

test("appends to a query already in the path", async () => {
  const { calls, client } = fake(200, "{}");
  await client.get("/x?a=1", { query: { b: 2 } });
  assert.equal(calls[0]?.url, "https://acme.test/api/x?a=1&b=2");
});

test("turns a validation answer into ApiError with field messages", async () => {
  const { client } = fake(422, '{"message":"Invalid","errors":{"name":["Required"]}}');
  await assert.rejects(client.get("/x"), (error: ApiError) => {
    assert.equal(error.status, 422);
    assert.deepEqual(error.errors, { name: ["Required"] });
    return true;
  });
});

test("keeps the error code and how long to wait", async () => {
  const send = (async () =>
    new Response('{"message":"No","code":"too_many_attempts"}', {
      status: 429,
      headers: { "Retry-After": "120" },
    })) as typeof fetch;
  const client = createApiClient({ baseUrl: "/v1", fetch: send });
  await assert.rejects(client.get("/x"), { code: "too_many_attempts", retryAfter: 120 });
  await assert.rejects(fake(502, "<html>").client.get("/x"), {
    code: undefined,
    retryAfter: undefined,
  });
});

test("handles empty and non-JSON answers", async () => {
  assert.equal(await fake(204, "").client.delete("/x"), undefined);
  await assert.rejects(fake(200, "<html>").client.get("/x"), ApiError);
  await assert.rejects(fake(502, "<html>").client.get("/x"), { status: 502 });
});

test("never sends the token to another host", async () => {
  const { calls, client } = fake(200, "{}");
  await assert.rejects(client.get("//evil.test/x"), TypeError);
  await assert.rejects(client.get("https://evil.test/x"), TypeError);
  for (const path of ["/\\evil.test/x", "/\t/evil.test/x"])
    await assert.rejects(client.get(path), TypeError);
  assert.equal(calls.length, 0);
});
