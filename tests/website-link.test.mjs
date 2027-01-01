import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';

const source = readFileSync(new URL('../website/site.js', import.meta.url), 'utf8');

function renderLink(hostname, configuredUrl = '') {
  const links = [{ hidden: true }, { hidden: true }];
  const statuses = [{ hidden: false }, { hidden: false }];
  const errors = [];
  runInNewContext(source.replace("const APP_URL = '';", `const APP_URL = ${JSON.stringify(configuredUrl)};`), {
    URL,
    location: { hostname },
    document: { querySelectorAll: (selector) => selector === '[data-app-link]' ? links : statuses },
    console: { error: (...args) => errors.push(args) },
  });
  return { links, statuses, errors };
}

test('local preview opens the existing Expo server', () => {
  const { links, statuses } = renderLink('localhost');
  assert.equal(links[0].href, 'http://localhost:8081/');
  assert.ok(links.every((link) => !link.hidden));
  assert.ok(statuses.every((status) => status.hidden));
});

test('public site shows unavailable status until an app URL is configured', () => {
  const { links, statuses } = renderLink('bhonandh.github.io');
  assert.ok(links.every((link) => link.hidden));
  assert.ok(statuses.every((status) => !status.hidden));
});

test('public app link accepts HTTPS and rejects invalid destinations', () => {
  const configured = renderLink('bhonandh.github.io', 'https://app.example.com/');
  assert.equal(configured.links[0].href, 'https://app.example.com/');
  assert.ok(configured.statuses.every((status) => status.hidden));
  for (const url of ['http://app.example.com/', '/app']) {
    const invalid = renderLink('bhonandh.github.io', url);
    assert.ok(invalid.links.every((link) => link.hidden));
    assert.equal(invalid.errors.length, 1);
  }
});
