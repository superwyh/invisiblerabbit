import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { X, ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react';
import type {Language} from '../types';
import {translator} from '../data/ui';

export function Dialog({title, lang, close, children, large=false, step}: {
  title:string; lang:Language; close:()=>void; children:ReactNode;
  large?:boolean; step?:(n:number)=>void;
}) {
  const ref=useRef<HTMLDialogElement>(null);
  useLayoutEffect(()=>{
    const dialog=ref.current!;
    dialog.showModal();
    return ()=>dialog.close();
  },[]);
  return <dialog ref={ref} aria-label={title} className={'overlay '+(large?'lightbox':'album')}
    onClick={e=>{if(e.target===e.currentTarget) close();}}
    onCancel={e=>{e.preventDefault();close();}}
    onKeyDown={e=>{
      e.stopPropagation();
      if(step && (e.key==='ArrowLeft'||e.key==='ArrowRight')){
        e.preventDefault();step(e.key==='ArrowLeft'?-1:1);
      }
    }}>
    <div className="dialog-frame">
      <header><h2 className="font-display">{title}</h2>
        <button className="dismiss" title={translator(lang)('close')+' (Esc)'} autoFocus aria-label={translator(lang)('close')} onClick={close}><X size={22}/></button>
      </header>
      {children}
    </div>
  </dialog>;
}

type GalleryProps={lang:Language;images:string[];title:string;shots?:boolean};
export function Gallery({lang,images,title,shots=false}:GalleryProps) {
  const [index,setIndex]=useState<number|null>(null);
  const touch=useRef<{x:number;y:number}|null>(null);
  const swiped=useRef(false);
  const t=translator(lang);
  const close=()=>setIndex(null);
  const step=(n:number)=>setIndex(i=>i===null?null:(i+n+images.length)%images.length);
  const full=index===null?null:images[index];
  return <>
    <div className={shots?'shot-strip':'event-grid'}>{images.map((src,i)=>
      <button key={src} aria-label={t('zoom')+' · '+title+' '+(i+1)} aria-haspopup="dialog" onClick={()=>setIndex(i)}>
        <img loading={shots?'lazy':'eager'} src={shots?src.replace('.webp','-thumb.webp'):src} alt={title+' '+(i+1)}/>
        <Maximize2 size={16} aria-hidden/>
      </button>)}
    </div>
    {full && <Dialog title={title} lang={lang} close={close} large step={shots?step:undefined}>
      <button className="full-photo" aria-label={t('close')+' · '+title}
        onPointerDown={e=>{if(e.pointerType==='mouse') swiped.current=false;}}
        onClick={e=>{if(!e.detail||!swiped.current) close(); swiped.current=false;}}
        onTouchStart={e=>{
          swiped.current=false;
          touch.current=shots&&e.touches.length===1 ? {x:e.touches[0].clientX,y:e.touches[0].clientY}:null;
        }}
        onTouchEnd={e=>{
          if(!touch.current) return;
          const dx=e.changedTouches[0].clientX-touch.current.x,dy=e.changedTouches[0].clientY-touch.current.y;
          touch.current=null;
          if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.5){swiped.current=true;step(dx<0?1:-1);}
        }}
        onTouchCancel={()=>{touch.current=null;}}>
        <img key={full} src={full} alt={title+' '+(index!+1)}/>
      </button>
      {shots && <div className="photo-controls">
        <button aria-label={t('prev')} onClick={()=>step(-1)}><ChevronLeft size={21}/></button>
        <output aria-live="polite">{index!+1} / {images.length}</output>
        <button aria-label={t('next')} onClick={()=>step(1)}><ChevronRight size={21}/></button>
      </div>}
    </Dialog>}
  </>;
}
