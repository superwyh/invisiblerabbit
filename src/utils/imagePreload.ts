import {DEFAULT_GAMES} from '../data/defaultGames';
import {EXHIBITIONS} from '../data/exhibitions';
import {INITIAL_STUDIO_INFO} from '../data/studio';

export const shotThumbnail = (src: string) => src.replace(/\.webp$/, '-thumb.webp');

const games = DEFAULT_GAMES.map(game => {
  const shots = game.screenshots.map(shot => shot.url);
  return {id: game.id, previews: [game.coverImage, ...shots.map(shotThumbnail)], shots};
});
const team = ['/IMG/logo.png', ...Object.values(INITIAL_STUDIO_INFO.team ?? {})
  .flatMap(group => group.members.map(member => member.image))];
const groups = new Map<string, readonly string[]>([
  ...games.map(game => [game.id, [...game.previews, ...game.shots]] as const),
  ...EXHIBITIONS.map(event => [event.id, event.photos] as const),
  ['studio', team],
]);

type Connection = EventTarget & {saveData?: boolean; effectiveType?: string};

export function createImagePreloader() {
  // Reuse the exact URLs displayed by the galleries and let the browser manage eviction.
  let pending = new Set([
    ...games.flatMap(game => game.previews),
    ...EXHIBITIONS.flatMap(event => event.photos),
    ...games.flatMap(game => game.shots),
    ...team,
  ]);
  let active = 0;
  let ready = false;

  function prioritize(id: string) {
    const matching = groups.get(id);
    if (matching && pending.size) {
      pending = new Set([...matching.filter(src => pending.has(src)), ...pending]);
    }
  }

  function start() {
    const network = (navigator as Navigator & {connection?: Connection}).connection;
    function pump() {
      if (!ready || document.hidden || !navigator.onLine || network?.saveData ||
          ['slow-2g', '2g'].includes(network?.effectiveType ?? '')) return;

      const limit = network?.effectiveType === '3g' ? 1 : 2;
      while (active < limit && pending.size) {
        const src = pending.values().next().value!;
        pending.delete(src);
        // A deep link or an early click may already have loaded this image.
        if (Array.from(document.images).some(img => img.getAttribute('src') === src && img.naturalWidth)) continue;
        const image = new Image();
        image.fetchPriority = 'low';
        image.decoding = 'async';
        active++;
        image.onload = image.onerror = () => {
          active--;
          pump();
        };
        image.src = src;
      }
    }

    function begin() {
      ready = true;
      pump();
    }
    let cancelIdle: (() => void) | undefined;
    function afterLoad() {
      if (typeof window.requestIdleCallback === 'function') {
        const handle = window.requestIdleCallback(begin, {timeout: 1500});
        cancelIdle = () => window.cancelIdleCallback(handle);
      } else {
        const handle = window.setTimeout(begin, 350);
        cancelIdle = () => window.clearTimeout(handle);
      }
    }
    if (document.readyState === 'complete') afterLoad();
    else window.addEventListener('load', afterLoad, {once: true});
    document.addEventListener('visibilitychange', pump);
    window.addEventListener('online', pump);
    network?.addEventListener('change', pump);
    return () => {
      ready = false;
      cancelIdle?.();
      window.removeEventListener('load', afterLoad);
      document.removeEventListener('visibilitychange', pump);
      window.removeEventListener('online', pump);
      network?.removeEventListener('change', pump);
    };
  }
  return {start, prioritize};
}
