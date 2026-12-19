import {useLayoutEffect,useRef,type CSSProperties} from 'react';
import {useReducedMotion} from 'motion/react';
import type {GameItem} from '../types';

const arrows=['←','↑','↓','→'];
const columns=14, rows=7;
const pieces=Array.from({length:columns*rows},(_,i)=>({
  x:i%columns, y:Math.floor(i/columns),
}));
const timing='cubic-bezier(.2,.68,.16,1)';

function reveal(art:HTMLElement, id:string, reduced:boolean) {
  const animations:Animation[]=[];
  // All parts share an end time so reversing a partially opened cover retraces the same frames.
  const total=625;
  function play(node:Element, frames:Keyframe[], duration=total, delay=0, easing='linear'){
    animations.push(node.animate(frames,{duration,delay,easing,endDelay:total-duration-delay,fill:'both'}));
  }
  const image=art.querySelector('img')!;
  if(id==='invisible-room') {
    play(art,[
      {clipPath:'inset(48.5% 50%)'},
      {clipPath:'inset(48.5% 0%)',offset:.24},
      {clipPath:'inset(44% 0%)',offset:.34},
      {clipPath:'inset(0%)',offset:.81},
      {clipPath:'inset(0%)'},
    ]);
    play(image,[
      {opacity:0},{opacity:0,offset:.21},{opacity:1,offset:.36},{opacity:1},
    ]);
    play(art.querySelector('.tuning')!,reduced?[
      {opacity:.36},{opacity:0},
    ]:[
      {opacity:1,transform:'translateY(-14%)'},
      {opacity:.55,transform:'translateY(16%)'},
      {opacity:.27,transform:'translateY(-8%)'},
      {opacity:0,transform:'translateY(0)'},
    ],420,190,'steps(12)');
    play(art.querySelector('.beam')!,[
      {opacity:1,transform:'translateY(0)'},{opacity:.9,transform:'translateY(0)',offset:.25},
      {opacity:0,transform:'translateY(6500%)'},
    ],520);
  } else {
    const assembly=art.querySelector('.assembly')!;
    play(image,[{opacity:0},{opacity:1}],38,568);
    play(assembly,[{opacity:1},{opacity:0}],18,607);
    if(id==='fight-with-keys') {
      assembly.querySelectorAll('i').forEach((tile,i)=>{
        const {x,y}=pieces[i];
        const scatter=(x*31+y*23+x*y*17)%113;
        const delay=52+x*20+scatter;
        play(tile,[
          {opacity:0,transform:reduced?'scale(.7)':`translate(${(scatter%5-2)*7}px,${i%2?15:-15}px) scale(.25)`},
          {opacity:1,transform:reduced?'scale(1)':'translate(0,0) scale(1.08)',offset:.72},
          {opacity:1,transform:'translate(0,0) scale(1)'},
        ],157,delay,'steps(5,end)');
      });
    } else {
      assembly.querySelectorAll('i').forEach((slab,i)=>{
        const delay=112+i*105;
        play(slab,[
          {clipPath:'inset(100% 0 0 0)',transform:'translateY(15px)'},
          {clipPath:'inset(0% 0 0 0)',transform:'translateY(0)'},
        ],176,delay,timing);
        play(slab.nextElementSibling!,[
          {opacity:0,transform:`translateY(${reduced?-38:-95}px) scale(.75)`},
          {opacity:1,transform:'translateY(0) scale(1)',offset:.48},
          {opacity:1,transform:'translateY(-6px) scale(1)',offset:.62},
          {opacity:1,transform:'translateY(0) scale(1)',offset:.8},
          {opacity:0,transform:'translateY(0) scale(.82)'},
        ],242,42+i*105,'ease-in-out');
      });
    }
  }
  return animations;
}

export function GameArt({game,title,expanded}:{game:GameItem; title:string; expanded:boolean}){
  const root=useRef<HTMLDivElement>(null);
  const effects=useRef<Animation[]>([]);
  const reduced=useReducedMotion();
  useLayoutEffect(()=>{
    if(!root.current?.animate) return;
    const items=reveal(root.current,game.id,!!reduced);
    effects.current=items;
    return ()=>{items.forEach(item=>item.cancel()); effects.current=[];};
  },[game.id,reduced]);
  useLayoutEffect(()=>{
    for(const item of effects.current){
      if((item.playbackRate>0)!==expanded) {
        item.reverse();
        item.updatePlaybackRate(expanded?1:reduced?-1.27:-1.04);
      }
    }
  },[expanded,reduced]);
  const fight=game.id==='fight-with-keys';
  return <div className="game-art" ref={root} style={{'--art':`url("${game.coverImage}")`} as CSSProperties}>
    <img className="key-art" src={game.coverImage} alt={title} width={fight?460:1280} height={fight?215:720}/>
    {game.id==='invisible-room'?<><i className="tuning"/><i className="beam"/></>:
      <div className="assembly" aria-hidden="true">
        {fight?pieces.map(({x,y},i)=><i key={i} style={{
          left:x*100/columns+'%',top:y*100/rows+'%',
          backgroundPosition:`${x*100/(columns-1)}% ${y*100/(rows-1)}%`,
        }}/>):arrows.map((key,i)=><span key={key}>
          <i style={{backgroundPosition:i*100/3+'% 50%'}}/><b>{key}</b>
        </span>)}
      </div>}
  </div>;
}
