import type { CSSProperties } from 'react';
import type { GameItem } from '../types';

const keys = ['←', '↑', '↓', '→'];
function BattleTitle({ title }: { title: string }) {
  return Array.from(title).map((letter, i) => {
    if (letter === ' ') return '\u00a0';
    const style = { '--beat': i, '--tilt': i % 2 ? '8deg' : '-8deg' } as CSSProperties;
    return <span className="strike" key={i} style={style}>
      <span className="glyph">{letter}</span>
      <i className="pixels"/>
    </span>;
  });
}

export function GameTitle({game,title}:{game:GameItem;title:string}) {
  return <>
    <span aria-hidden className="game-sprite">
      <img className="game-icon" src={game.icon} alt="" width={40} height={40}/>
    </span>
    <span className="game-name font-display" data-title={title} aria-hidden>
      {game.id==='fight-with-keys' ? <BattleTitle title={title}/> : title}
      {game.id==='key-hero' && <span className="little-bridge">
        {keys.map((key,i)=><i key={key} style={{'--slot':i} as CSSProperties}>{key}</i>)}
      </span>}
    </span>
  </>;
}
