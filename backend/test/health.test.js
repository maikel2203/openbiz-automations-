import test from "node:test";
import assert from "node:assert/strict";
import app from "../src/app.js";

test("health endpoint returns API status", async (t) => {
    const server = app.listen(0);
    t.after(() => server.close());

    await new Promise((resolve) => server.once("listening", resolve));
    const address = server.address();
    const response = await fetch(`http://127.0.0.1:${address.port}/api/v1/health`);
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.status, "ok");
    assert.equal(body.service, "openbiz-automations-api");
    assert.equal(typeof body.timestamp, "string");
});

test("unknown API routes return a structured 404", async (t) => {
    const server = app.listen(0);
    t.after(() => server.close());

    await new Promise((resolve) => server.once("listening", resolve));
    const address = server.address();
    const response = await fetch(`http://127.0.0.1:${address.port}/api/v1/not-a-route`);
    const body = await response.json();

    assert.equal(response.status, 404);
    assert.equal(body.error.code, "ROUTE_NOT_FOUND");
});
