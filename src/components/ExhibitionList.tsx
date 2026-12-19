import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import type {Language} from '../types';
import { EXHIBITIONS, type Exhibition } from '../data/exhibitions';
import { translator } from '../data/ui';
import { DEFAULT_GAMES, gameCopy } from '../data/defaultGames';
import { AwardBadges } from './AwardBadges';
import { Dialog, Gallery } from './Gallery';

type Props = { exhibition: Exhibition; lang: Language; openGame: (id:string)=>void };
export function ExhibitionAlbum({ exhibition, lang, openGame }: Props) {
  const t=translator(lang);
  const game=DEFAULT_GAMES.find(g=>g.id===exhibition.gameId);
  const copy=game && gameCopy(game,lang);
  const award=copy?.awards.find(a=>a.id===exhibition.awardId);
  return <div className="album-body">
    {game && copy && <section aria-label={t('awards')}>
      <button className="event-game font-display" onClick={()=>openGame(game.id)}>
        <img src={game.icon} alt=""/>{copy.title}<ArrowUpRight size={14}/>
      </button>
      {award && <AwardBadges groups={[award]}/>}
    </section>}
    <Gallery title={exhibition.titles[lang]+' · '+t('photo')} images={exhibition.photos} lang={lang}/>
    <dl>{(['date','venue','organizer'] as const).map(field=>
      <React.Fragment key={field}><dt>{t(field)}</dt><dd>{exhibition.details[lang][field]}</dd></React.Fragment>
    )}</dl>
  </div>;
}
export function ExhibitionDialog({close,origin,...props}: Props & {close:()=>void;origin:HTMLElement|null}) {
  return <Dialog lang={props.lang} title={props.exhibition.titles[props.lang]} close={close} origin={()=>origin}>
    {()=><ExhibitionAlbum {...props}/>}
  </Dialog>;
}
export function ExhibitionList({lang,open,prioritize}:{lang:Language;open:(e:Exhibition,origin:HTMLElement)=>void;prioritize?:(id:string)=>void}) {
  return <section aria-label={translator(lang)('events')} className="events">
    {EXHIBITIONS.map(e=><button key={e.id} aria-haspopup="dialog" onClick={click=>open(e,click.currentTarget)}
      onPointerEnter={()=>prioritize?.(e.id)} onFocus={()=>prioritize?.(e.id)}>
      <img src={'/media/'+e.id+'.webp'} width={550} height={310} alt=""/>
      <span className="font-display">{e.titles[lang]}</span>
      <time dateTime={e.date}>{e.date.replace('-','.')}</time>
    </button>)}
  </section>;
}
