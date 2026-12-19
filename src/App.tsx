import {useState, useEffect, useLayoutEffect, useRef, type MouseEvent} from 'react';
import {AnimatePresence, MotionConfig, useReducedMotion} from 'motion/react';
import type {Language} from './types';
import {DEFAULT_GAMES, gameCopy} from './data/defaultGames';
import {INITIAL_STUDIO_INFO as studio} from './data/studio';
import type {Exhibition} from './data/exhibitions';
import {translator} from './data/ui';
import {currentRoute, metadata, pathFor, syncHead} from './utils/routes';
import {playClickSound,playModalOpenSound,playGameSound,playShutter} from './utils/audio';
import {createImagePreloader} from './utils/imagePreload';
import {LanguagePicker} from './components/LanguagePicker';
import {GameTitle} from './components/GameTitle';
import {Rabbit,useRabbitFlight} from './components/Rabbit';
import {GameDetail} from './components/GameDetail';
import {StudioAboutModal} from './components/StudioAboutModal';
import {ExhibitionDialog,ExhibitionList} from './components/ExhibitionList';

export default function App(){
  const [{id,lang},setRoute]=useState(currentRoute);
  const [about,setAbout]=useState(false);
  const [event,setEvent]=useState<Exhibition|null>(null);
  const [mounted,setMounted]=useState<string[]>(()=>id?[id]:[]);
  const [hover,setHover]=useState('');
  const [focus,setFocus]=useState('');
  const brand=useRef<HTMLButtonElement>(null);
  const eventOrigin=useRef<HTMLElement|null>(null);
  const team=useRef<HTMLDivElement>(null);
  useRabbitFlight(about,brand,team);
  const reduced=useReducedMotion();
  const t=translator(lang);
  const hot=event||about ? '' : hover||focus;
  const first=useRef(true);
  const [images]=useState(createImagePreloader);
  const blankClick=useRef<{x:number; y:number; time:number; overlay:boolean} | null>(null);

  useEffect(images.start,[images]);
  useEffect(()=>{
    const target=event?.id || (about?'studio':hot||id);
    if(target) images.prioritize(target);
  },[images,hot,id,event,about]);
  useEffect(()=>{
    const handle=()=>{ setEvent(null);setAbout(false);setRoute(currentRoute()); };
    const prior=history.scrollRestoration;
    history.scrollRestoration='manual';
    window.addEventListener('popstate',handle);
    return ()=>{window.removeEventListener('popstate',handle);history.scrollRestoration=prior;};
  },[]);
  useLayoutEffect(()=>{syncHead(id,lang);},[id,lang]);
  useLayoutEffect(()=>{
    if(!about) return;
    team.current?.querySelector('button')?.focus({preventScroll:true});
    return ()=>{requestAnimationFrame(()=>brand.current?.focus({preventScroll:true}));};
  },[about]);
  useLayoutEffect(()=>{
    setMounted(old=>id && !old.includes(id)?[...old,id]:old);
    const cleanup=window.setTimeout(()=>setMounted(id?[id]:[]),reduced?570:680);
    const title=id?document.getElementById('title-'+id):null;
    const initial=first.current;
    // Strict Mode may run the mount effect twice before the first frame.
    const markReady=window.requestAnimationFrame(()=>{first.current=false;});
    if(!initial && title) title.focus({preventScroll:true});
    if(!id && initial) return ()=>{clearTimeout(cleanup);cancelAnimationFrame(markReady);};
    // Follow the header as the preceding game folds, without native scroll anchoring.
    const start=performance.now(), from=window.scrollY, duration=initial?0:(reduced?540:650);
    let frame=0, canceled=false;
    const stop=()=>{canceled=true;cancelAnimationFrame(frame);};
    function align(){
      if(canceled) return;
      const progress=duration?Math.min(1,(performance.now()-start)/duration):1;
      const to=title?Math.max(0,title.getBoundingClientRect().top+window.scrollY-(innerWidth<620?48:32)):0;
      window.scrollTo({top:from+(to-from)*(1-(1-progress)**3),behavior:'instant'});
      if(progress<1) frame=requestAnimationFrame(align);
    }
    frame=requestAnimationFrame(align);
    window.addEventListener('wheel',stop,{passive:true});
    window.addEventListener('touchstart',stop,{passive:true});
    return ()=>{stop();cancelAnimationFrame(markReady);clearTimeout(cleanup);window.removeEventListener('wheel',stop);window.removeEventListener('touchstart',stop);};
  },[id,reduced]);

  function select(next:string|null){
    setEvent(null);
    setHover('');
    if(next===id) {
      // Wait for the native exhibition dialog to release focus and scroll lock.
      requestAnimationFrame(()=>{
        const button=document.getElementById('title-'+next);
        button?.focus({preventScroll:true});
        button?.scrollIntoView({block:'start',behavior:'smooth'});
      });
      return;
    }
    next?playGameSound(next):playClickSound();
    const url=new URL(location.href);
    url.pathname=pathFor(next);
    url.searchParams.set('lang',lang);
    history.pushState(null,'',url);
    setRoute({id:next,lang});
  }
  function change(language:Language) {
    playClickSound();
    const url=new URL(location.href);
    url.searchParams.set('lang',language);
    history.replaceState(null,'',url);
    setRoute({id,lang:language});
  }
  function openEvent(item:Exhibition,origin:HTMLElement|null=null){
    eventOrigin.current=origin;
    playShutter();
    setEvent(item);
  }
  function handlePageClick(e:MouseEvent<HTMLDivElement>) {
    const previous=blankClick.current;
    blankClick.current=null;
    if (e.button!==0 || !e.detail || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const target=e.target as Element;
    const blank=!target.closest('button,a,img,svg,input,textarea,select,[contenteditable],p,li,dt,dd,span,time,h2,h3,h4,output');
    // The first click can dismiss a backdrop. Catch the second even if its target changed.
    if(previous && (blank || previous.overlay) && (e.detail===2 || e.timeStamp-previous.time<360)
       && Math.hypot(e.clientX-previous.x,e.clientY-previous.y)<8) {
      e.preventDefault();
      e.stopPropagation();
      setAbout(false);
      setEvent(null);
      setFocus('');
      setHover('');
      if(id) select(null);
    } else if(blank) {
      blankClick.current={x:e.clientX,y:e.clientY,time:e.timeStamp,overlay:!!target.closest('dialog,[role="dialog"]')};
    }
  }
  return <MotionConfig reducedMotion="user">
    <div onClickCapture={handlePageClick}>
    <div className="studio font-sans" inert={about} onKeyDown={e=>{
      if(e.key==='Escape' && !e.defaultPrevented && !event && id){
        document.getElementById('title-'+id)?.focus({preventScroll:true});
        select(null);
      }
    }}>
      <header className="corner"><LanguagePicker lang={lang} change={change}/></header>
      {hot==='invisible-room' && hot!==id && <div aria-hidden className="interference"/>}
      <main className="portfolio">
        <h1><button ref={brand} className="brand font-display" title={t('about')} aria-haspopup="dialog"
          onPointerEnter={()=>images.prioritize('studio')} onFocus={()=>images.prioritize('studio')}
          onClick={()=>{playModalOpenSound();setAbout(true);}}>
          <Rabbit/>{metadata(null,lang).name}
        </button></h1>
        <section aria-label={t('games')} className="games">
        {DEFAULT_GAMES.map(game=>{
          const copy=gameCopy(game,lang), expanded=game.id===id;
          return <article key={game.id} className={'work '+game.id+(expanded?' expanded':'')+(game.id===hot&&!expanded?' hot':'')}>
            <h2><button className="game-toggle" id={'title-'+game.id}
              aria-expanded={expanded} aria-label={copy.title+' · '+game.releaseYear}
              aria-describedby={expanded?undefined:'tag-'+game.id} aria-controls={'panel-'+game.id}
              onPointerEnter={e=>{if(e.pointerType==='mouse'||e.pointerType==='pen'){setFocus('');setHover(game.id);}}}
              onPointerLeave={()=>setHover('')}
              onFocus={e=>{if(e.currentTarget.matches(':focus-visible')){setHover('');setFocus(game.id);}}}
              onBlur={()=>setFocus('')}
              onClick={()=>select(expanded?null:game.id)}>
              <GameTitle game={game} title={copy.title}/>
              <time dateTime={game.releaseYear}>{game.releaseYear}</time>
              <span className="game-tag" id={'tag-'+game.id}>{copy.tagline}</span>
            </button></h2>
            <div className="fold" id={'panel-'+game.id} inert={!expanded} aria-hidden={!expanded}>
              <div>{(expanded||mounted.includes(game.id)) && <GameDetail game={game} expanded={expanded} lang={lang} select={select} openEvent={openEvent}/>}</div>
            </div>
          </article>;
        })}
        </section>
        <ExhibitionList lang={lang} open={openEvent} prioritize={images.prioritize}/>
      </main>
    </div>
    {event && <ExhibitionDialog exhibition={event} origin={eventOrigin.current} lang={lang} close={()=>setEvent(null)} openGame={select}/>}
    <div className="font-sans" ref={team} role={about?'dialog':undefined} aria-modal={about||undefined} aria-label={about?t('about'):undefined}>
      <AnimatePresence>{about && <StudioAboutModal studioInfo={studio} lang={lang} onClose={()=>setAbout(false)}/>}</AnimatePresence>
    </div>
    </div>
  </MotionConfig>;
}
