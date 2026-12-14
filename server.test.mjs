import assert from "node:assert/strict";
import { test } from "node:test";
import { server } from "./server.mjs";

test("таймаут AI отправляет заявку на ручной разбор", async () => {
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });

  try {
    const start = Date.now();
    const response = await fetch(`http://127.0.0.1:${server.address().port}/api/triage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: "Заявка [timeout]" }),
    });

    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), {
      status: "manual_review", topic: null, draft: null,
    });
    assert.ok(Date.now() - start < 900);
  } finally {
    server.closeAllConnections();
    await new Promise((resolve) => server.close(resolve));
  }
});
