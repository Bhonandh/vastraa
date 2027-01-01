import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';

const notFound = readFileSync(new URL('../website/404.html', import.meta.url), 'utf8')
  .match(/<script>([\s\S]*?)<\/script>/)[1];
const restore = readFileSync(new URL('../website/restore-route.js', import.meta.url), 'utf8');
const origin = 'https://bhonandh.github.io';

test('Pages base URL is enabled only for the Pages build', () => {
  const config = createRequire(import.meta.url)('../app.config.js');
  const original = process.env.VASTRAA_PAGES;
  try {
    delete process.env.VASTRAA_PAGES;
    assert.equal(config({ config: { experiments: { typedRoutes: true } } }).experiments.baseUrl, undefined);
    process.env.VASTRAA_PAGES = '1';
    assert.deepEqual(config({ config: { experiments: { typedRoutes: true } } }).experiments, {
      typedRoutes: true, baseUrl: '/vastraa/app',
    });
  } finally {
    if (original === undefined) delete process.env.VASTRAA_PAGES;
    else process.env.VASTRAA_PAGES = original;
  }
});

function redirect(path) {
  const url = new URL(path, origin);
  let destination;
  runInNewContext(notFound, {
    location: {
      pathname: url.pathname, search: url.search, hash: url.hash,
      replace: (value) => { destination = value; },
    },
    encodeURIComponent,
  });
  return destination;
}

function restoreRoute(path) {
  const url = new URL(path, origin);
  let restored;
  const state = { key: 'existing' };
  runInNewContext(restore, {
    URL, URLSearchParams, location: url,
    history: { state, replaceState: (value, _, destination) => { restored = { value, destination }; } },
  });
  return { restored, state };
}

test('404 round-trips deep routes, query strings and fragments without adding history entries', () => {
  for (const route of ['/vastraa/app', '/vastraa/app/clothing/123?x=a%26b&x=2#details', '/vastraa/app/wardrobe']) {
    const destination = redirect(route);
    assert.ok(destination.startsWith('/vastraa/app/?__vastraa_route='));
    const { restored, state } = restoreRoute(destination);
    assert.equal(restored.destination, route);
    assert.equal(restored.value, state);
  }
});

test('404 leaves non-app paths alone and restoration rejects unrelated paths', () => {
  for (const path of ['/vastraa/', '/vastraa/application', '/outside']) assert.equal(redirect(path), undefined);
  for (const path of ['//evil.example/', '/vastraa/application', '/vastraa/app/../other']) {
    assert.equal(restoreRoute(`/vastraa/app/?__vastraa_route=${encodeURIComponent(path)}`).restored, undefined);
  }
});
