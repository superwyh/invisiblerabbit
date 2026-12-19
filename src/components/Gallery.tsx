import {useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode} from 'react';
import {X, ChevronLeft, ChevronRight, Maximize2} from 'lucide-react';
import type {Language} from '../types';
import {translator} from '../data/ui';
import {shotThumbnail} from '../utils/imagePreload';
import {animateGallery} from '../utils/galleryMotion';
import {playShutter} from '../utils/audio';

type DialogProps = {
  title:string; lang:Language; close:()=>void; children:(dismiss:()=>void)=>ReactNode;
  origin:()=>HTMLElement|null; large?:boolean; step?:(n:number)=>void;
};

export function Dialog({title,lang,close,children,origin,large=false,step}:DialogProps) {
  const ref=useRef<HTMLDialogElement>(null);
  const animations=useRef<Animation[]>([]);
  const openedFrom=useRef<HTMLElement|null>(null);
  const wheel=useRef({distance:0,last:0,locked:false});
  const latest=useRef({origin,step});
  useLayoutEffect(()=>{ latest.current={origin,step}; });
  useLayoutEffect(()=>{
    const dialog=ref.current!;
    dialog.showModal();
    openedFrom.current=latest.current.origin();
    animations.current=animateGallery(dialog,openedFrom.current,false);
    function scroll(e:WheelEvent) {
      if(!latest.current.step || e.ctrlKey || dialog.classList.contains('closing')) return;
      const delta=e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX;
      if(!delta || (!e.shiftKey && Math.abs(delta)<Math.abs(e.deltaY))) return;
      e.preventDefault();
      const w=wheel.current;
      if(e.timeStamp-w.last>145 || w.distance*delta<0) {w.distance=0; w.locked=false;}
      w.last=e.timeStamp;
      if(w.locked) return;
      w.distance+=delta*(e.deltaMode===1?16:e.deltaMode===2?innerWidth:1);
      if(Math.abs(w.distance)>=32) {
        w.locked=true;
        latest.current.step(Math.sign(w.distance));
      }
    }
    dialog.addEventListener('wheel',scroll,{passive:false});
    return ()=>{
      dialog.removeEventListener('wheel',scroll);
      animations.current.forEach(a=>a.cancel());
      dialog.close();
    };
  },[]);

  function dismiss(){
    const dialog=ref.current!;
    if(dialog.classList.contains('closing')) return;
    dialog.classList.add('closing');
    const anchor=origin();
    const opening=animations.current;
    if(large && anchor===openedFrom.current && opening[0]?.playState==='running') {
      // A quick second click should reverse the zoom without jumping to full size.
      for(const animation of opening) {
        animation.effect?.updateTiming({fill:'both'});
        animation.reverse();
      }
    } else {
      opening.forEach(a=>a.cancel());
      animations.current=animateGallery(dialog,anchor,true);
    }
    Promise.allSettled(animations.current.map(a=>a.finished)).then(()=>{
      if(!dialog.open) return;
      close();
    });
  }
  return <dialog ref={ref} aria-label={title} className={'overlay '+(large?'lightbox':'album')}
    onClick={e=>{if(e.target===e.currentTarget) dismiss();}}
    onCancel={e=>{e.preventDefault(); e.stopPropagation(); dismiss();}}
    onKeyDown={e=>{
      e.stopPropagation();
      if(step && (e.key==='ArrowLeft'||e.key==='ArrowRight')){
        e.preventDefault();
        if(!e.currentTarget.classList.contains('closing')) step(e.key==='ArrowLeft'?-1:1);
      }
    }}>
    <div className="dialog-frame">
      <header><h2 className="font-display">{title}</h2>
        <button className="dismiss" title={translator(lang)('close')+' (Esc)'} autoFocus
          aria-label={translator(lang)('close')} onClick={dismiss}><X size={22}/></button>
      </header>
      {children(dismiss)}
    </div>
  </dialog>;
}

type GalleryProps={lang:Language;images:string[];title:string;shots?:boolean};

export function Gallery({lang,images,title,shots=false}:GalleryProps) {
  const [index,setIndex]=useState<number|null>(null);
  const thumbs=useRef<(HTMLButtonElement|null)[]>([]);
  const strip=useRef<HTMLSpanElement>(null);
  const drag=useRef<{id:number; x:number; y:number; dx:number}|null>(null);
  const moved=useRef(false);
  const shift=useRef(0);
  const returnTo=useRef<number|null>(null);
  const t=translator(lang);
  function settle(offset:number) {
    const track=strip.current;
    if(!track) return;
    track.style.transform='';
    track.getAnimations().forEach(a=>a.cancel());
    if(!offset) return;
    track.animate([{transform:`translateX(${offset}px)`},{transform:'translateX(0px)'}],
      {duration:matchMedia('(prefers-reduced-motion: reduce)').matches?230:305,easing:'cubic-bezier(.2,.7,.18,1)'});
  }
  useLayoutEffect(()=>{
    settle(shift.current);
    shift.current=0;
    // Native dialog.close() restores the original button. Correct it after the dialog unmounts.
    if(index===null && returnTo.current!==null){
      thumbs.current[returnTo.current]?.focus({preventScroll:true});
      returnTo.current=null;
    }
  },[index]);
  function step(n:number,offset=0) {
    if(!strip.current || drag.current) return;
    shift.current=offset+n*strip.current.clientWidth;
    setIndex(i=>i===null?null:(i+n+images.length)%images.length);
  }
  function down(e:PointerEvent<HTMLButtonElement>){
    moved.current=false;
    if(!shots || !e.isPrimary || e.button!==0) return;
    drag.current={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0};
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function move(e:PointerEvent<HTMLButtonElement>){
    const start=drag.current;
    if(!start || start.id!==e.pointerId || !strip.current) return;
    const dx=e.clientX-start.x;
    if(!moved.current && (Math.abs(dx)<6 || Math.abs(dx)<Math.abs(e.clientY-start.y))) return;
    if(!moved.current) strip.current.getAnimations().forEach(a=>a.cancel());
    moved.current=true;
    const width=strip.current.clientWidth;
    start.dx=Math.max(-width,Math.min(width,dx));
    strip.current.style.transform=`translateX(${start.dx}px)`;
  }
  function end(e:PointerEvent<HTMLButtonElement>) {
    const start=drag.current;
    if(!start || start.id!==e.pointerId) return;
    drag.current=null;
    if(!moved.current) return;
    if(e.type==='pointerup' && Math.abs(start.dx)>Math.min(64,e.currentTarget.clientWidth*.14))
      step(-Math.sign(start.dx),start.dx);
    else settle(start.dx);
  }
  function close() {
    drag.current=null;
    moved.current=false;
    returnTo.current=index;
    setIndex(null);
  }
  const source=index===null?null:thumbs.current[index]?.querySelector('img');
  const ratio=shots?16/9:(source?.naturalWidth||4)/(source?.naturalHeight||3);
  return <>
    <div className={shots?'shot-strip':'event-grid'}>{images.map((src,i)=>
      <button key={src} ref={el=>{thumbs.current[i]=el;}} aria-label={t('zoom')+' · '+title+' '+(i+1)}
        aria-haspopup="dialog" onClick={()=>{if(!shots) playShutter(); setIndex(i);}}>
        <img loading={shots?'lazy':'eager'} src={shots?shotThumbnail(src):src} alt={title+' '+(i+1)}/>
        <Maximize2 size={16} aria-hidden/>
      </button>)}
    </div>
    {index!==null && <Dialog title={title} lang={lang} close={close} origin={()=>thumbs.current[index]} large step={shots?step:undefined}>
      {dismiss=><>
        <button className="full-photo" aria-label={t('close')+' · '+title}
          style={{'--ratio':ratio,'--native':(shots?1440:source?.naturalWidth||1600)+'px'} as CSSProperties}
          onPointerDown={down} onPointerMove={move} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end}
          onClick={e=>{if(!e.detail||!moved.current) dismiss(); moved.current=false;}}>
          <span className="photo-track" ref={strip}>
            {(shots?[-1,0,1]:[0]).map(offset=>{
              const i=(index+offset+images.length)%images.length;
              const src=images[i];
              return <span className="photo-slide" key={src} aria-hidden={offset!==0}
                style={{left:offset*100+'%'}}>
                {shots && <img className="photo-preview" alt="" src={shotThumbnail(src)} draggable={false}/>}
                <img src={src} alt={offset?'':title+' '+(i+1)} draggable={false}/>
              </span>;
            })}
          </span>
        </button>
        {shots && <div className="photo-controls">
          <button aria-label={t('prev')} onClick={()=>step(-1)}><ChevronLeft size={21}/></button>
          <output aria-live="polite">{index+1} / {images.length}</output>
          <button aria-label={t('next')} onClick={()=>step(1)}><ChevronRight size={21}/></button>
        </div>}
      </>}
    </Dialog>}
  </>;
}
