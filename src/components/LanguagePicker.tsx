import { useRef, useState, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';
import { codes, names, languages, translator } from '../data/ui';
import type { Language } from '../types';

export function LanguagePicker({lang, change}: {lang: Language; change: (l: Language) => void}) {
  const [open,setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const options = useRef<(HTMLButtonElement|null)[]>([]);
  useEffect(() => {
    if (!open) return;
    const outside = (e:PointerEvent) => { if (!wrap.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('pointerdown',outside);
    return () => document.removeEventListener('pointerdown',outside);
  },[open]);
  function close() { setOpen(false); button.current?.focus({preventScroll:true}); }
  function focus(index:number) {
    setOpen(true);
    requestAnimationFrame(() => options.current[(index+languages.length)%languages.length]?.focus());
  }
  return <div className="picker" ref={wrap}
    onPointerEnter={e => { if(e.pointerType==='mouse') setOpen(true); }}
    onPointerLeave={e => { if (e.pointerType==='mouse' && !options.current.includes(document.activeElement as HTMLButtonElement)) setOpen(false); }}
    onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}
    onKeyDown={e => {
      if (open && e.key==='Escape') { e.stopPropagation(); close(); }
      if (e.key==='ArrowDown' || e.key==='ArrowUp') {
        e.preventDefault();
        const i=options.current.indexOf(document.activeElement as HTMLButtonElement);
        focus(i<0 ? (e.key==='ArrowUp' ? languages.length-1 : 0) : i+(e.key==='ArrowDown'?1:-1));
      }
    }}>
    <button ref={button} aria-expanded={open} aria-controls="languages" aria-label={translator(lang)('language')+' · '+names[lang]}
      onClick={e=> { if (e.detail===0) { if (open) close(); else focus(languages.indexOf(lang)); }
        else setOpen(prev=> !prev || matchMedia('(hover:hover)').matches); }}>
      {names[lang]} <ChevronDown size={12} aria-hidden />
    </button>
    <div id="languages" hidden={!open}>{languages.map((l,i)=>
      <button key={l} ref={el=>{options.current[i]=el;}} lang={codes[l]} aria-current={l===lang?'true':undefined}
        onClick={()=>{ if(l!==lang) change(l); close(); }}>{names[l]}</button>)}
    </div>
  </div>;
}
