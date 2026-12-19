import assert from 'node:assert/strict';
import test from 'node:test';
import {readRoute,metadata} from './routes';
import {DEFAULT_GAMES} from '../data/defaultGames';
import {existsSync} from 'node:fs';

test('shared pages and all local screenshots exist in four languages',()=>{
  for(const game of DEFAULT_GAMES) {
    assert.equal(game.screenshots.length,4);
    for(const shot of game.screenshots){
      assert.ok(existsSync('public'+shot.url));
      assert.ok(existsSync('public'+shot.url.replace('.webp','-thumb.webp')));
    }
    for(const lang of ['zh','en','ja','ko'] as const){
      const meta=metadata(game.id,lang);
      assert.deepEqual(readRoute(new URL(meta.url+'?lang='+lang),'ko'),{id:game.id,lang});
      assert.ok(meta.title && meta.description && existsSync('public'+new URL(meta.image).pathname));
    }
  }
  assert.deepEqual(readRoute(new URL('https://in.visiblerabbit.com/games/unknown/'),'ja'),{id:null,lang:'ja'});
});
