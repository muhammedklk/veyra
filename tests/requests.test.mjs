import assert from "node:assert/strict";
import { mkdtemp, readFile, rmdir, unlink } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Readable } from "node:stream";
import test from "node:test";
import { createRequestHandler } from "../server/requests.mjs";

const contact = { type: "contact", name: "Example", email: "test@example.org", message: "Hello" };
const quote = { type: "quote", name: " Example ", email: contact.email, service: "road", origin: "Kochi", destination: "Chennai" };

async function inbox(t) {
  const directory = await mkdtemp(join(tmpdir(), "veyra-test-"));
  const path = join(directory, "requests.jsonl");
  t.after(async () => {
    await unlink(path).catch(error => { if (error.code !== "ENOENT") throw error; });
    await rmdir(directory);
  });
  const receive = createRequestHandler(directory);
  async function submit(value, headers = {}, method = "POST") {
    const body = Buffer.from(typeof value === "string" ? value : JSON.stringify(value));
    const req = Readable.from([body.subarray(0, 100), body.subarray(100)]);
    req.method = method;
    req.url = "/api/requests";
    req.headers = { host: "localhost:5173", origin: "http://localhost:5173", "content-type": "application/json; charset=utf-8", ...headers };
    req.socket = {};
    const res = {
      setHeader() {},
      writeHead(status) { this.status = status; },
      end(data) { this.body = JSON.parse(data); },
    };
    await receive(req, res, () => assert.fail("Unexpected passthrough"));
    return { status: res.status, body: res.body };
  }
  return { submit, path };
}

test("accepts contact and quote, saves only form fields, and returns only a unique ID", async t => {
  const { submit, path } = await inbox(t);
  const first = await submit({ ...contact, unexpected: "ignore me" });
  const second = await submit(quote);
  for (const { status, body } of [first, second]) {
    assert.equal(status, 201);
    assert.deepEqual(Object.keys(body), ["id"]);
    assert.match(body.id, /^VY-[0-9A-F]+$/);
  }
  assert.notEqual(first.body.id, second.body.id);
  const lines = (await readFile(path, "utf8")).trim().split("\n").map(JSON.parse);
  assert.equal(lines.length, 2);
  assert.deepEqual(lines[0], { ...contact, id: first.body.id, createdAt: lines[0].createdAt });
  assert.deepEqual(lines[1], { ...quote, name: "Example", message: "", weight: "", id: second.body.id, createdAt: lines[1].createdAt });
});

test("malformed, oversized, cross-origin or invalid submissions are never saved", async t => {
  const { submit, path } = await inbox(t);
  assert.equal((await submit(contact, {}, "GET")).status, 405);
  assert.equal((await submit(contact, { "content-type": "text/plain" })).status, 415);
  assert.equal((await submit(contact, { origin: "https://example.org" })).status, 403);
  assert.equal((await submit(contact, { "sec-fetch-site": "cross-site" })).status, 403);
  assert.equal((await submit("not json")).status, 400);
  assert.equal((await submit({ ...contact, message: "€".repeat(6000) })).status, 413);
  for (const value of [
    null, {}, { ...contact, type: "other" }, { ...contact, name: "  " }, { ...contact, name: "x".repeat(101) },
    { ...contact, message: "" }, { ...contact, email: "not-an-email" }, { ...contact, email: "a".repeat(180) + "@example.org" },
    { ...quote, message: "x".repeat(2001) }, { ...quote, origin: 2 }, { ...quote, destination: "x".repeat(121) },
    { ...quote, service: "unknown" }, { ...quote, weight: "x".repeat(61) },
  ]) {
    const { status, body } = await submit(value);
    assert.equal(status, 422);
    assert.deepEqual(Object.keys(body), ["error"]);
  }
  await assert.rejects(readFile(path), { code: "ENOENT" });
});

test("all other website paths fall through to Vite", async () => {
  const receive = createRequestHandler();
  for (const url of ["/contact", "/quote", "/api/requests/any", "/"]) {
    assert.equal(await receive({ url }, {}, () => "next"), "next");
  }
});
