import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import test from 'node:test';
import {DEFAULT_GAMES} from '../data/defaultGames';
import {EXHIBITIONS} from '../data/exhibitions';
import {INITIAL_STUDIO_INFO} from '../data/studio';
import {createImagePreloader, shotThumbnail} from './imagePreload';

test('preload after load and idle, pause on constrained connections and reuse each image URL once', t => {
  const requests: MockImage[] = [];
  class MockImage {
    onload!: () => void;
    onerror!: () => void;
    fetchPriority = '';
    src = '';
    constructor() { requests.push(this); }
  }
  let idle: (() => void) | undefined;
  const win = Object.assign(new EventTarget(), {
    requestIdleCallback(fn: () => void) { idle = fn; return 1; },
    cancelIdleCallback() { idle = undefined; },
  });
  const cover = DEFAULT_GAMES[0].coverImage;
  const doc = Object.assign(new EventTarget(), {
    hidden: false, readyState: 'loading', images: [{getAttribute: () => cover, naturalWidth: 1280}],
  });
  const connection = Object.assign(new EventTarget(), {saveData: true, effectiveType: '4g'});
  const browser = {window: win, document: doc, navigator: {onLine:true, connection}, Image: MockImage};
  for (const [key, value] of Object.entries(browser)) {
    const original = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, {value, configurable: true});
    t.after(() => {
      if (original) Object.defineProperty(globalThis, key, original);
      else Reflect.deleteProperty(globalThis, key);
    });
  }

  const preload = createImagePreloader();
  preload.start()(); // React Strict Mode mounts the effect twice.
  const stop = preload.start();
  assert.equal(idle, undefined);
  win.dispatchEvent(new Event('load'));
  assert.equal(requests.length, 0);
  idle!();
  assert.equal(requests.length, 0);
  connection.saveData = false;
  connection.effectiveType = '2g';
  connection.dispatchEvent(new Event('change'));
  assert.equal(requests.length, 0);
  connection.effectiveType = '4g';
  connection.dispatchEvent(new Event('change'));
  assert.equal(requests.length, 2);
  const event = EXHIBITIONS[1];
  preload.prioritize(event.id);
  requests[0].onerror();
  assert.equal(requests[2].src, event.photos[0]);
  doc.hidden = true;
  requests[1].onload();
  requests[2].onload();
  assert.equal(requests.length, 3);
  doc.hidden = false;
  doc.dispatchEvent(new Event('visibilitychange'));
  assert.equal(requests.length, 5);
  preload.prioritize(event.id);

  const expected = new Set([
    ...DEFAULT_GAMES.flatMap(game => [game.coverImage, ...game.screenshots.flatMap(shot => [shotThumbnail(shot.url), shot.url])]),
    ...EXHIBITIONS.flatMap(e => e.photos),
    '/IMG/logo.png', ...INITIAL_STUDIO_INFO.team!.zh.members.map(m => m.image),
  ]);
  expected.delete(cover);
  for (let i=3; i<expected.size; i++) requests[i].onload();
  assert.equal(requests.length, expected.size);
  assert.deepEqual(new Set(requests.map(r => r.src)), expected);
  for (const request of requests) {
    assert.equal(request.fetchPriority, 'low');
    assert.ok(existsSync('public'+request.src), request.src);
  }
  stop();
});
