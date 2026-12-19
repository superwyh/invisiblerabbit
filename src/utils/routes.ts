import {DEFAULT_GAMES,gameCopy} from '../data/defaultGames';
import {INITIAL_STUDIO_INFO as studio} from '../data/studio';
import {codes,languages} from '../data/ui';
import type {Language} from '../types';

export const site='https://in.visiblerabbit.com';
export const pathFor=(id:string|null)=> id?'/games/'+id+'/':'/';
export const langKey='invisible-rabbit.language';
export function readRoute(url:URL, stored?:string|null) {
  const slug=url.pathname.match(/^\/games\/([\w-]+)(?:\/index\.html|\/)?$/)?.[1];
  const game=DEFAULT_GAMES.find(g=>g.id===slug);
  const lang=[url.searchParams.get('lang'),stored].find(l=>languages.includes(l as Language)) as Language|undefined;
  return { id:game?.id??null,lang:lang??'zh' };
}
export function currentRoute(){
  if(typeof window==='undefined') return {id:null,lang:'zh' as Language};
  let stored=null;
  try { stored=localStorage.getItem(langKey); } catch {}
  return readRoute(new URL(location.href),stored);
}
export function metadata(id:string|null,lang:Language) {
  const game=DEFAULT_GAMES.find(g=>g.id===id);
  const copy=game && gameCopy(game,lang);
  const name=lang==='zh'?studio.nameZh:studio.locales?.[lang]?.name??studio.name;
  const title=copy?copy.title+' · '+name:lang==='zh'?'不见兔 · Invisible Rabbit':name;
  const description=copy?.tagline??(lang==='zh'?studio.taglineZh:studio.locales?.[lang]?.tagline??studio.tagline);
  const url=site+pathFor(id);
  const image=site+'/media/'+(game?.id??'invisible-room')+'-share.jpg';
  return {title,description,url,image,name,code:codes[lang]};
}
export function syncHead(id:string|null,lang:Language) {
  const meta=metadata(id,lang);
  document.documentElement.lang=meta.code;
  document.title=meta.title;
  document.querySelector('meta[name="description"]')?.setAttribute('content',meta.description);
  document.querySelector('link[rel="canonical"]')?.setAttribute('href',meta.url);
  for (const key of ['title','url','image','description'] as const) {
    document.querySelector('meta[property="og:'+key+'"]')?.setAttribute('content',meta[key]);
  }
  try { localStorage.setItem(langKey,lang); } catch {}
}
