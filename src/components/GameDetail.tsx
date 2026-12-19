import {ArrowUpRight, ChevronLeft, ChevronRight} from 'lucide-react';
import {DEFAULT_GAMES, gameCopy} from '../data/defaultGames';
import {translator} from '../data/ui';
import {EXHIBITIONS, type Exhibition} from '../data/exhibitions';
import {AwardBadges} from './AwardBadges';
import {Gallery} from './Gallery';
import type {GameItem, Language} from '../types';
import {playClickSound} from '../utils/audio';

export function GameDetail({game,lang,select,openEvent}: {
  game:GameItem; lang:Language; select:(id:string)=>void; openEvent:(e:Exhibition)=>void
}) {
  const t=translator(lang), copy=gameCopy(game,lang);
  const index=DEFAULT_GAMES.findIndex(g=>g.id===game.id);
  return <div className="detail">
    <div className="detail-top">
      <p>{copy.tagline}</p>
      {game.links.map(link=><a key={link.id} href={link.url} target="_blank" rel="noopener noreferrer" onClick={playClickSound}>
        {link.label}<ArrowUpRight size={15} aria-hidden/>
      </a>)}
    </div>
    <img className="key-art" src={game.coverImage} alt={copy.title}
      width={game.id==='fight-with-keys'?460:1280} height={game.id==='fight-with-keys'?215:720}/>
    <p className="synopsis">{copy.description}</p>
    {game.screenshots.length>0 && <section aria-label={t('shots')}>
      <Gallery lang={lang} title={copy.title+' · '+t('shots')} images={game.screenshots.map(s=>s.url)} shots/>
    </section>}
    {copy.awards.length>0 && <section className="honors" aria-label={t('awards')}>
      {copy.awards.map(group=>{
        const event=EXHIBITIONS.find(e=>e.gameId===game.id && e.awardId===group.id);
        return <div key={group.id}>
          <AwardBadges groups={[group]}/>
          {event && <button aria-haspopup="dialog" onClick={()=>openEvent(event)}>{t('photo')}<ArrowUpRight size={13}/></button>}
        </div>;
      })}
    </section>}
    <nav aria-label={t('games')}>{[-1,1].map(d=>{
      const other=DEFAULT_GAMES[(index+d+DEFAULT_GAMES.length)%DEFAULT_GAMES.length];
      return <button key={d} onClick={()=>select(other.id)}>
        {d<0 && <ChevronLeft size={15}/>}{gameCopy(other,lang).title}{d>0 && <ChevronRight size={15}/>}
      </button>;
    })}</nav>
  </div>;
}
