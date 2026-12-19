import {useEffect,useLayoutEffect,useRef,type RefObject} from 'react';
import {useReducedMotion} from 'motion/react';

export function Rabbit(){
  const mark=useRef<HTMLSpanElement>(null);
  const reduced=useReducedMotion();
  useEffect(()=>{
    const rabbit=mark.current!;
    function reset(){
      rabbit.style.removeProperty('--gaze-x');
      rabbit.style.removeProperty('--gaze-y');
    }
    function look(e:PointerEvent){
      if(e.pointerType==='touch' || rabbit.closest('[inert]')) return;
      const rect=rabbit.getBoundingClientRect();
      const dx=e.clientX-rect.left-rect.width*.72;
      const dy=e.clientY-rect.top-rect.height*.5;
      const distance=Math.hypot(dx,dy);
      if(distance>300){reset(); return;}
      const strength=(reduced ? .8 : 1)*Math.min(1,(300-distance)/80)/Math.max(18,distance);
      rabbit.style.setProperty('--gaze-x',dx*strength*1.45+'px');
      rabbit.style.setProperty('--gaze-y',dy*strength*1.15+'px');
    }
    window.addEventListener('pointermove',look,{passive:true});
    document.documentElement.addEventListener('pointerleave',reset);
    return ()=>{
      window.removeEventListener('pointermove',look);
      document.documentElement.removeEventListener('pointerleave',reset);
      reset();
    };
  },[reduced]);
  return <span className="rabbit-mark" ref={mark} aria-hidden="true">
    <span className="rabbit-body">
      <img src="/media/rabbit.webp" width={25} height={32} alt=""/>
      <i/><i/>
    </span>
  </span>;
}

// Keep the traveller outside both the backdrop blur and the scrollable team panel.
export function useRabbitFlight(open:boolean,home:RefObject<HTMLButtonElement|null>,panel:RefObject<HTMLDivElement|null>){
  const reduced=useReducedMotion();
  const flight=useRef<Animation|null>(null);
  useLayoutEffect(()=>{
    const a=home.current?.querySelector<HTMLElement>('.rabbit-body');
    const b=panel.current?.querySelector<HTMLImageElement>('[data-studio-logo]');
    if(!a || !b || !a.animate) return;
    const current=flight.current;
    if(current && current.playState==='running'){
      if((current.playbackRate>0)!==open) current.reverse();
      return;
    }
    const start=a.getBoundingClientRect(), end=b.getBoundingClientRect();
    if(!end.width || !start.width) return;
    const rabbit=new Image();
    rabbit.src='/media/rabbit.webp';
    rabbit.className='rabbit-flight';
    rabbit.alt='';
    document.body.append(rabbit);
    a.style.visibility=b.style.visibility='hidden';
    const hop=reduced?30:Math.min(86,Math.max(46,Math.abs(start.top-end.top)*.26));
    function pose(t:number, lift=0, tilt=0, squash=1){
      const x=start.left+(end.left-start.left)*t;
      const y=start.top+(end.top-start.top)*t-lift;
      if(reduced){tilt=0; squash=1;}
      const scale=(start.height+(end.height-start.height)*t)/32;
      return {transform:`translate3d(${x}px,${y}px,0) scale(${scale/squash},${scale*squash}) rotate(${tilt}deg)`};
    }
    const anim=rabbit.animate([
      {...pose(0),offset:0}, {...pose(.03,-3,0,.92),offset:.08},
      {...pose(.28,hop*.8,-9),offset:.29}, {...pose(.52,hop,-5),offset:.47},
      {...pose(.79,hop*.64,5),offset:.65}, {...pose(1,0,0,.94),offset:.85},
      {...pose(1,5),offset:.93}, {...pose(1),offset:1},
    ],{duration:570,easing:'cubic-bezier(.34,.04,.33,1)',fill:'both'});
    if(!open) {anim.currentTime=570;anim.reverse();}
    flight.current=anim;
    const finish=()=>{
      rabbit.remove();
      if(flight.current!==anim) return;
      a.style.removeProperty('visibility');
      b.style.removeProperty('visibility');
      flight.current=null;
    };
    anim.onfinish=anim.oncancel=finish;
  },[open,reduced,home,panel]);
  useLayoutEffect(()=>()=>{flight.current?.cancel();},[]);
}
