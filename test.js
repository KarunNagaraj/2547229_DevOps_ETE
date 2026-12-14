const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");

let server;

before(async () => {
    server = spawn(process.execPath, ["server.js"]);

    for (let i = 0; i < 30; i++) {
        try {
            const response = await fetch(
                "http://localhost:3000/health"
            );
            if (response.ok) return;
        } catch {}

        await new Promise(resolve => setTimeout(resolve, 500));
    }

    throw new Error("Application failed to start");
});

after(() => {
    server.kill();
});

test("Application homepage is accessible", async () => {
    const response = await fetch("http://localhost:3000");
    assert.equal(response.status, 200);

    const html = await response.text();
    assert.ok(html.includes("Cats vs Dogs"));
});

test("Application health endpoint works", async () => {
    const response = await fetch(
        "http://localhost:3000/health"
    );

    assert.equal(response.status, 200);
    assert.equal(await response.text(), "Healthy");
});

test("Prometheus metrics endpoint works", async () => {
    const response = await fetch(
        "http://localhost:3000/metrics"
    );

    assert.equal(response.status, 200);

    const metrics = await response.text();
    assert.ok(metrics.includes("http_requests_total"));
});