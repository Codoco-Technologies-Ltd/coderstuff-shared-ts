import assert from "node:assert/strict";
import { test } from "node:test";
import { isTenantSlug } from "./tenant.ts";

test("accepts a plain slug and rejects unsafe ones", () => {
  assert.equal(isTenantSlug("acme-bd"), true);
  for (const bad of ["a", "1acme", "Acme", "acme_", "acme.bd", "a; drop"]) {
    assert.equal(isTenantSlug(bad), false, bad);
  }
});
