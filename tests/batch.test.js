import test from "node:test";
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { promises as fs } from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { CSV_HEADER, listingLine, parseCsv, readProducts, runBatch, writtenProducts } from "../src/batch.js";

test("reads products from plain text and from CSV files of different spreadsheets", () => {
  assert.deepEqual(
    readProducts('soy candle, lavender\n\n  12" oak ruler \r\nsoy candle, lavender\n', "Home"),
    [{ product: "soy candle, lavender", category: "Home" }, { product: '12" oak ruler', category: "Home" }],
  );
  assert.deepEqual(
    readProducts('\uFEFFSKU;Product;Category\r\n1;"mug; ""big""\nblue";Kitchen\r\n2;ring;\r\n', "Jewelry"),
    [{ product: 'mug; "big" blue', category: "Kitchen" }, { product: "ring", category: "Jewelry" }],
  );
  assert.deepEqual(readProducts(""), []);
});

test("a written listing can be read again, and other files are refused", () => {
  const item = { product: 'mug "big", blue', category: "Kitchen" };
  const listing = { title: "Mug", description: "One.\n\nTwo, \"three\".", tags: ["a b", "c d"], title_alternatives: ["X", "Y"] };
  const file = CSV_HEADER + listingLine(item, listing);
  assert.deepEqual(parseCsv(file)[1], [item.product, "Kitchen", "Mug", listing.description, "a b,c d", "X | Y"]);
  assert.deepEqual([...writtenProducts(file)], [item.product]);
  assert.equal(writtenProducts("").size, 0);
  for (const cut of [30, 4]) assert.throws(() => writtenProducts(file.slice(0, CSV_HEADER.length + cut)), /middle of a listing/);
  assert.throws(() => writtenProducts(file.slice(0, -20)), /middle of a listing/);
  assert.throws(() => writtenProducts("name,price\nmug,3\n"), /not a file/);
});

test("skips a refused product and stops when nothing more can work", async () => {
  const run = async (statuses) => {
    const saved = [];
    const result = await runBatch(statuses.map((status, i) => ({ product: `p${i}`, category: "", status })), {
      generate: async ({ status }) => {
        if (status !== 200) throw Object.assign(new Error("no"), { status });
        return { title: "T", tags: [] };
      },
      save: async (line) => saved.push(line),
      report: () => {},
    });
    return [result.written, result.failed, result.stopped, saved.length];
  };
  assert.deepEqual(await run([200, 400, 400, 400, 200]), [2, 3, false, 2]);
  assert.deepEqual(await run([200, 429, 200]), [1, 1, true, 1]);
  assert.deepEqual(await run([500, 200, 500, 500, 200]), [1, 3, true, 1]);
});

test("seerxo batch writes the file, stops without credits and pays only for the rest on the next run", async (t) => {
  let credits = 2;
  const asked = [];
  const server = http.createServer((req, res) => {
    let body = "";
    req.on("data", (chunk) => { body += chunk; });
    req.on("end", () => {
      const reply = (status, data) => { res.writeHead(status, { "Content-Type": "application/json" }); res.end(JSON.stringify(data)); };
      if (req.url === "/mcp/quota") return reply(200, { success: true, quota: { remaining: credits } });
      if (req.method !== "POST" || req.url !== "/v1/generate" || !req.headers["x-mcp-signature"] || !req.headers["x-mcp-api-key"]) {
        return reply(401, { success: false, error: "Unauthorized" });
      }
      const { product_name: product } = JSON.parse(body);
      if (credits === 0) return reply(429, { success: false, error: "Monthly quota exceeded" });
      credits -= 1;
      asked.push(product);
      return reply(200, { success: true, data: { title: `Title of ${product}`, description: "D", tags: ["a"], title_alternatives: [] } });
    });
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const home = await fs.mkdtemp(path.join(os.tmpdir(), "seerxo-batch-"));
  t.after(async () => { server.close(); await fs.rm(home, { recursive: true }); });
  await fs.writeFile(path.join(home, "products.txt"), "soy candle\noak tray\nsilver ring\n");

  const seerxo = (...args) => new Promise((resolve) => {
    execFile(process.execPath, [path.resolve("bin/seerxo.js"), "batch", ...args], {
      cwd: home,
      env: {
        ...process.env, NODE_ENV: "production", HOME: home, USERPROFILE: home, SEERXO_EMAIL: "a@example.com",
        SEERXO_API_KEY: "testkey.12345678901234567890", SEERXO_HOST: `http://127.0.0.1:${server.address().port}`,
      },
    }, (error, stdout, stderr) => resolve({ code: error?.code ?? 0, stdout, stderr })).stdin.end();
  });

  const unasked = await seerxo("products.txt");
  assert.equal(unasked.code, 1);
  assert.match(unasked.stdout, /3 listings, 1 credit each \(you have 2\)/);
  assert.match(unasked.stderr, /--yes/);
  assert.deepEqual(asked, []);

  const first = await seerxo("products.txt", "--yes");
  assert.equal(first.code, 1);
  assert.match(first.stderr, /silver ring: .*quota/i);
  assert.match(first.stdout, /2 saved in seerxo-listings.csv, 1 failed/);

  credits = 5;
  const second = await seerxo("products.txt", "--yes");
  assert.equal(second.code, 0, second.stderr);
  assert.deepEqual(asked, ["soy candle", "oak tray", "silver ring"]);
  const file = await fs.readFile(path.join(home, "seerxo-listings.csv"), "utf8");
  assert.deepEqual(parseCsv(file).slice(1).map((row) => row[2]), ["Title of soy candle", "Title of oak tray", "Title of silver ring"]);

  assert.match((await seerxo("products.txt")).stdout, /Nothing to do/);
  assert.match((await seerxo("products.txt", "--yes", "--out")).stderr, /needs a file name/);
  assert.match((await seerxo("missing.txt")).stderr, /File not found/);
  assert.match((await seerxo("products.txt", "--out", "products.txt")).stderr, /another file/);
});
