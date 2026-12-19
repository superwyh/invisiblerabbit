import React, {useEffect,useRef} from 'react';
import { AwardGroup } from '../types';

const LaurelBranch = ({ className }: { className: string }) => (
  <svg viewBox="0 0 48 180" fill="currentColor" aria-hidden="true" className={className}>
    <path d="M42 174C13 150 6 111 12 73C15 50 23 30 35 12" fill="none" stroke="currentColor" pathLength="1" strokeWidth="1.5" />
    <g><ellipse cx="31" cy="17" rx="4" ry="10" transform="rotate(26 31 17)" /></g>
    <g><ellipse cx="20" cy="42" rx="5" ry="11" transform="rotate(-32 20 42)" /></g>
    <g><ellipse cx="32" cy="47" rx="5" ry="10" transform="rotate(54 32 47)" /></g>
    <g><ellipse cx="10" cy="64" rx="5" ry="11" transform="rotate(-30 10 64)" /></g>
    <g><ellipse cx="27" cy="69" rx="5" ry="11" transform="rotate(56 27 69)" /></g>
    <g><ellipse cx="7" cy="91" rx="5" ry="11" transform="rotate(-14 7 91)" /></g>
    <g><ellipse cx="26" cy="94" rx="5" ry="11" transform="rotate(72 26 94)" /></g>
    <g><ellipse cx="10" cy="119" rx="5" ry="11" transform="rotate(-34 10 119)" /></g>
    <g><ellipse cx="30" cy="119" rx="5" ry="11" transform="rotate(76 30 119)" /></g>
    <g><ellipse cx="21" cy="146" rx="5" ry="11" transform="rotate(-47 21 146)" /></g>
    <g><ellipse cx="38" cy="140" rx="5" ry="10" transform="rotate(57 38 140)" /></g>
  </svg>
);

export function AwardBadges({groups}:{groups:AwardGroup[]}) {
  const ref=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const badges=ref.current!;
    if(!('IntersectionObserver' in window)) {
      badges.classList.add('bloom');
      return;
    }
    const observer=new IntersectionObserver(entries=>{
      if(entries.some(entry=>entry.isIntersecting)){
        badges.classList.add('bloom');
        observer.disconnect();
      }
    },{threshold:.2});
    observer.observe(badges);
    return ()=>observer.disconnect();
  },[]);
  return <div ref={ref} className={`laurels grid justify-items-center gap-4 ${groups.length > 1 ? 'sm:grid-cols-2' : ''}`}>
    {groups.map((group) => (
      <div key={group.id} className="relative flex min-h-24 w-full max-w-sm items-center justify-center px-7 py-2 text-center text-zinc-950">
        <LaurelBranch className="pointer-events-none absolute left-0 top-1/2 h-20 w-6 -translate-y-1/2" />
        <LaurelBranch className="pointer-events-none absolute right-0 top-1/2 h-20 w-6 -translate-y-1/2 -scale-x-100" />
        <div>
          <ul className="space-y-0.5 font-display text-xs font-semibold leading-relaxed">
            {group.awards.map((award) => (
              <li key={award} aria-label={award}>
                {award === 'SELECTED INDIE 80' ? (
                  <>
                    <span className="block font-mono-code text-[11px] tracking-[0.2em]">SELECTED </span>
                    <span className="mt-0.5 block text-lg font-bold tracking-wide">INDIE 80</span>
                  </>
                ) : award}
              </li>
            ))}
          </ul>
          {group.organizer && (
            <p className="mt-1.5 text-[11px] leading-relaxed text-zinc-600">
              {group.organizer}
            </p>
          )}
        </div>
      </div>
    ))}
  </div>;
}
