let shared: AudioContext | undefined;
let last: GainNode | undefined;

function audioContext() {
  try {
    const Context = window.AudioContext || (window as any).webkitAudioContext;
    if (!shared || shared.state === 'closed') shared = new Context();
    if (shared.state === 'suspended') void shared.resume().catch(() => {});
    return shared;
  } catch { return undefined; }
}

function cue() {
  const ctx = audioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  // Fade a previous cue out quickly when the visitor switches games mid-animation.
  if (last?.context === ctx) last.gain.setTargetAtTime(0, now, .008);
  const mix = ctx.createGain();
  last = mix;
  mix.connect(ctx.destination);
  let playing=0;
  function envelope(source: AudioScheduledSourceNode, out: AudioNode, delay:number, duration:number, level:number) {
    const gain=ctx!.createGain(), start=now+delay;
    gain.gain.setValueAtTime(.0001,start);
    gain.gain.linearRampToValueAtTime(level,start+.003);
    gain.gain.exponentialRampToValueAtTime(.0001,start+duration);
    out.connect(gain).connect(mix);
    playing++;
    source.onended=()=>{
      source.disconnect();
      if(source!==out) out.disconnect();
      gain.disconnect();
      if(--playing===0) {
        mix.disconnect();
        if(last===mix) last=undefined;
      }
    };
    source.start(start);
    source.stop(start+duration);
  }
  function tone(from:number,to:number,duration:number,level:number,delay=0,type:OscillatorType='sine') {
    const osc=ctx!.createOscillator();
    osc.type=type;
    osc.frequency.setValueAtTime(from,now+delay);
    osc.frequency.exponentialRampToValueAtTime(to,now+delay+duration);
    envelope(osc,osc,delay,duration,level);
  }
  function noise(hz:number, q:number, duration:number, level:number, delay=0) {
    const source=ctx!.createBufferSource(), filter=ctx!.createBiquadFilter();
    const buffer=ctx!.createBuffer(1,Math.ceil(duration*ctx!.sampleRate),ctx!.sampleRate);
    const samples=buffer.getChannelData(0);
    for(let i=0;i<samples.length;i++) samples[i]=Math.random()*2-1;
    source.buffer=buffer;
    filter.type='bandpass';
    filter.frequency.value=hz;
    filter.Q.value=q;
    source.connect(filter);
    envelope(source,filter,delay,duration,level);
  }
  return {tone,noise};
}

export const playClickSound = () => cue()?.tone(700,250,.045,.05);
export const playModalOpenSound = () => cue()?.tone(340,520,.08,.05);

export function playShutter() {
  const sound=cue();
  if(!sound) return;
  // Curtain, mirror and return spring.
  sound.noise(3800,1,.065,.19);
  sound.tone(650,170,.085,.075,.007,'triangle');
  sound.noise(1450,.85,.13,.18,.078);
  sound.noise(5300,2,.062,.09,.105);
}

export function playGameSound(id:string) {
  const sound=cue();
  if(!sound) return;
  if(id==='invisible-room') {
    sound.noise(880,1,.095,.26);
    sound.tone(128,55,.46,.095,.014,'triangle');
    sound.noise(3200,.55,.4,.09,.079);
    sound.tone(1970,3220,.31,.014,.095);
    sound.noise(1460,.7,.15,.12,.24);
  } else if(id==='fight-with-keys') {
    [0,.098,.175,.31].forEach((delay,i)=>{
      sound.noise(3300+170*i,1.5,.055,.18,delay);
      sound.tone(480+35*i,180,.068,.064,delay,'triangle');
      sound.noise(5100,1.4,.043,.085,delay+.043);
    });
  } else if(id==='key-hero') {
    sound.tone(265,780,.175,.032,0,'square');
    [392,494,587,784].forEach((hz,i)=>sound.tone(hz,hz,.104,.028,.142+i*.106,'square'));
    sound.tone(177,85,.16,.08,.469,'triangle');
  }
}
