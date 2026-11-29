const test = require("node:test");
const assert = require("node:assert/strict");
const { createServer } = require("./serve.js");

test("Air Guard AI static server serves project files", async (t) => {
  const server = createServer();
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  const base = `http://127.0.0.1:${address.port}`;

  t.after(() => new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
  }));

  const htmlResponse = await fetch(`${base}/`);
  assert.equal(htmlResponse.status, 200);
  assert.match(htmlResponse.headers.get("content-type"), /text\/html/);
  const html = await htmlResponse.text();
  assert.match(html, /Air Guard AI/);
  assert.match(html, /style\.css/);
  assert.match(html, /app\.js/);

  const cssResponse = await fetch(`${base}/style.css`);
  assert.equal(cssResponse.status, 200);
  assert.match(cssResponse.headers.get("content-type"), /text\/css/);

  const jsResponse = await fetch(`${base}/app.js`);
  assert.equal(jsResponse.status, 200);
  assert.match(jsResponse.headers.get("content-type"), /javascript/);

  const missingResponse = await fetch(`${base}/missing-file.txt`);
  assert.equal(missingResponse.status, 404);
});

test("static server rejects unsupported methods", async (t) => {
  const server = createServer();
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const base = `http://127.0.0.1:${server.address().port}`;

  t.after(() => new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
  }));

  const response = await fetch(base, { method: "POST" });
  assert.equal(response.status, 405);
});
