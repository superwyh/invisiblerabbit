// The picture keeps its aspect ratio: reveal the cropped edges as it leaves its thumbnail.
export function zoomFrame(from: DOMRect, to: DOMRect) {
  const scale = Math.max(from.width / to.width, from.height / to.height);
  const x = from.left + from.width / 2 - to.left - to.width / 2;
  const y = from.top + from.height / 2 - to.top - to.height / 2;
  const cropX = Math.max(0, (to.width - from.width / scale) / 2);
  const cropY = Math.max(0, (to.height - from.height / scale) / 2);
  return {
    transform: `translate3d(${x}px,${y}px,0) scale(${scale})`,
    clipPath: `inset(${cropY}px ${cropX}px round ${3/scale}px)`,
  };
}

export function animateGallery(dialog: HTMLDialogElement, origin: HTMLElement | null, closing: boolean) {
  const animations: Animation[] = [];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const full = dialog.querySelector<HTMLElement>('.full-photo');
  const from = (full ? origin : origin?.querySelector('img'))?.getBoundingClientRect();
  const visible = from && from.width && from.height && from.bottom > 0 && from.top < innerHeight;
  const ease = 'cubic-bezier(.22,.72,.16,1)';
  const fade = [{opacity:0}, {opacity:1}];
  function play(node: Element, frames: Keyframe[], duration: number, delay = 0) {
    const anim = node.animate(closing ? [...frames].reverse() : frames, {
      duration, delay, fill: closing ? 'both' : 'backwards',
      easing: closing ? 'cubic-bezier(.45,0,.3,1)' : ease,
    });
    animations.push(anim);
    return anim;
  }

  if (full) {
    const target = full.getBoundingClientRect();
    if (visible && target.width && target.height) {
      play(full, [zoomFrame(from,target), {
        transform:'translate3d(0,0,0) scale(1)', clipPath:'inset(0px 0px round 0px)',
      }], closing ? 280 : 390);
    } else play(full, fade, 180);
    dialog.querySelectorAll('.dialog-frame>header,.photo-controls').forEach(node =>
      play(node, fade, closing ? 100 : 170, closing ? 0 : 175));
  } else {
    const cards = Array.from(dialog.querySelectorAll<HTMLElement>('.event-grid button'));
    const first = cards[0]?.getBoundingClientRect();
    play(dialog, [{backgroundColor:'transparent'}, {backgroundColor:'#fff'}], 210, closing ? 170 : 0);
    dialog.querySelectorAll('.dialog-frame>header,.album-body>section,.album-body>dl').forEach(node =>
      play(node, [{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],
        closing ? 150 : 320, closing ? 60 : 65));
    if (first) {
      // A fixed copy can travel outside the scrollable album without being clipped.
      const cover = origin?.querySelector('img');
      if (visible && cover) {
        const copy = cover.cloneNode(false) as HTMLImageElement;
        copy.className = 'travelling-cover';
        copy.setAttribute('aria-hidden','true');
        dialog.append(copy);
        const frame = (r: DOMRect) => ({
          transform:`translate3d(${r.left}px,${r.top}px,0)`, width:r.width+'px', height:r.height+'px',
        });
        const flight = play(copy, [frame(from), frame(first)], closing ? 255 : 365, closing ? 145 : 0);
        cards[0].style.visibility = 'hidden';
        const restore = () => {
          copy.remove();
          if (!dialog.querySelector('.travelling-cover')) cards[0].style.removeProperty('visibility');
        };
        flight.oncancel = restore;
        if (!closing) flight.onfinish = restore;
      } else {
        play(cards[0], [{opacity:0,transform:'scale(.76)'},{opacity:1,transform:'none'}], closing?235:325, closing?145:0);
      }
      cards.slice(1).forEach((card,i) => {
        const r = card.getBoundingClientRect();
        const travel = reduced ? .42 : 1;
        const x = travel*(first.left + (first.width-r.width)/2 - r.left);
        const y = travel*(first.top + (first.height-r.height)/2 - r.top);
        play(card, [
          {opacity:0,transform:`translate3d(${x}px,${y}px,0) scale(.88) rotate(${reduced?0:i%2?3:-3}deg)`},
          {opacity:1,transform:'translate3d(0,0,0) scale(1) rotate(0deg)'},
        ], closing ? 205 : 355, closing ? (3-i)*30 : 165+i*55);
      });
    }
  }
  return animations;
}
