import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';

const source = readFileSync(new URL('../website/site.js', import.meta.url), 'utf8');

function renderLink(hostname, baseURI) {
  const links = [{}, {}];
  runInNewContext(source, {
    URL,
    location: { hostname },
    document: { baseURI, querySelectorAll: () => links },
  });
  return links;
}

test('local preview opens the existing Expo server', () => {
  const links = renderLink('localhost', 'http://localhost:3000/');
  assert.equal(links[0].href, 'http://localhost:8081/');
});

test('deployed landing page links to the real app beneath its base path', () => {
  const links = renderLink('bhonandh.github.io', 'https://bhonandh.github.io/vastraa/');
  assert.ok(links.every((link) => link.href === 'https://bhonandh.github.io/vastraa/app/'));
});
