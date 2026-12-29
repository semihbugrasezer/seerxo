import { after, before, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { handleCli, setRuntimeConfig } from '../mcp-server.js';
import { formatListing, toTerminalText } from '../src/formatters/listing.js';

const LISTING = {
  title: 'Soy Candle, Lavender and Cedar, 8oz Amber Jar',
  title_alternatives: ['Lavender Cedar Candle in Amber Jar'],
  description: `${'A long first paragraph. '.repeat(12).trim()}\n\nSecond paragraph.`,
  tags: ['lavender candle', 'cedar candle'],
  features: ['Calm evening scent'],
  target_keywords: ['lavender soy candle'],
  cross_sell: '',
  suggested_attributes: { material: 'Soy wax', color: '' },
  shipping_tip: 'Wrap the jar.',
};

describe('seerxo generate', () => {
  const received = [];
  const originalLog = console.log;
  let server;
  let host;
  let printed;

  before(async () => {
    server = http.createServer((request, response) => {
      let body = '';
      request.on('data', (chunk) => { body += chunk; });
      request.on('end', () => {
        received.push(JSON.parse(body));
        response.setHeader('content-type', 'application/json');
        response.end(JSON.stringify({ success: true, data: { ...LISTING, title: `${LISTING.title} ${received.length}` }, usage: { limit: 5, remaining: 3, used: 2 } }));
      });
    });
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    host = `http://127.0.0.1:${server.address().port}`;
  });
  after(() => new Promise((resolve) => server.close(resolve)));
  beforeEach(() => {
    received.length = 0;
    printed = '';
  });

  // Runs all commands at the same time and restores console.log only after the last one.
  const runAll = async (...commands) => {
    setRuntimeConfig({ email: 'test@example.com', apiKey: 'test.1234567890123456', host });
    console.log = (...parts) => { printed += `${parts.join(' ')}\n`; };
    try {
      await Promise.all(commands.map((args) => handleCli(['generate', ...args])));
    } finally {
      console.log = originalLog;
    }
  };
  const run = (...args) => runAll(args);

  it('works without a category, which the API requires', async () => {
    await run('--product', 'soy candle');
    assert.equal(received[0].category, 'General');
    await run('--product', 'soy candle', '--category', 'Home & Living');
    assert.equal(received[1].category, 'Home & Living');
  });

  it('writes a new listing each time instead of repeating the first one', async () => {
    await run('--product', 'soy candle');
    await run('--product', 'soy candle');
    assert.equal(received.length, 2);
    assert.match(printed, /Amber Jar 1[\s\S]*Amber Jar 2/);
  });

  it('merges only requests that are exactly the same', async () => {
    await runAll(['--product', 'Soy candle'], ['--product', 'soy candle']);
    assert.equal(received.length, 2);
    await runAll(['--product', 'soy candle'], ['--product', 'soy candle', '--category', 'General']);
    assert.equal(received.length, 3);
  });

  it('prints text that can be copied as it is, with the extras and the credits', async () => {
    await run('--product', 'soy candle');
    assert.ok(printed.includes(LISTING.description));
    assert.ok(!/^[|+]/m.test(printed));
    assert.match(printed, /Lavender Cedar Candle in Amber Jar/);
    assert.match(printed, /3 credits left/);
  });
});

describe('formatListing', () => {
  it('leaves out what the API did not fill in', () => {
    const text = formatListing('candle', LISTING);
    assert.match(text, /material: Soy wax/);
    assert.match(text, /Selling points\nCalm evening scent/);
    assert.ok(!/color|Goes well with|Buyers may ask/.test(text));
    assert.match(formatListing('candle', { ...LISTING, missing_details: ['How long does it burn?'] }), /Buyers may ask this\..*\nHow long does it burn\?/);
    assert.ok(!/undefined|null/.test(formatListing('candle', { title: 'T', description: 'D', tags: [] })));
  });
});

describe('toTerminalText', () => {
  it('turns our markdown into plain text', () => {
    assert.equal(toTerminalText('# Title\n> Note\n**Score: 61** — [source](https://help.etsy.com/a)'), 'Title\nNote\nScore: 61 — source: https://help.etsy.com/a');
  });
});
