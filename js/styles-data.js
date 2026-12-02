/**
 * Algo Radio - Styles & Genome Definitions (Reference Master)
 */
const DEF={plan:'house',swing:[0,.05],modes:['natural minor'],ext:[3,4],variety:[2,3],kickX:[0,1],clapX:[0,1],hatN:[6,10],ohN:[2,4],percN:[3,6],percSync:[3,7],bassN:[5,8],bassSync:[5,9],chordN:[2,4],chordSync:[4,8],leadN:[4,8],leadSync:[3,7],padSeg:[1],arpN:[6,10],arpPer:[3,4,8],accent:['off']};
const STYLES=[
{fam:'House',name:'Deep house',sig:'Electric piano chords, a sub bass and congas.',bpm:[120,124],swing:[.08,.16],modes:['Dorian','natural minor'],ext:[4,5],variety:[2,4],kickX:[0,0],percN:[3,5],percSync:[3,6],bassN:[4,6],bassSync:[5,8],leadN:[4,7],padSeg:[1,2],arpN:[4,8],
 inst:{kick:['House','808'],clap:['Clap 909','Snap','Rim'],hat:['909','Shaker'],ohat:['909','Sizzle'],perc:['Congas','Bongos','Shakers'],bass:['Sub','Organ','FM'],chords:['Rhodes','Organ','Dub'],pad:['Warm','Choir','Glass'],arp:['Marimba','Bell','Pluck'],lead:['Pluck','Marimba','Whistle','Vox']}},
{fam:'House',name:'Classic house',sig:'Piano stabs, an organ bass and 909 drums, in a major key.',bpm:[122,126],swing:[.1,.18],modes:['major','Mixolydian','Dorian'],variety:[2,4],chordN:[3,5],chordSync:[5,9],leadN:[3,6],leadSync:[4,8],arpN:[4,8],
 inst:{kick:['909','House'],clap:['Clap 909','Clap 808'],hat:['909','808','Tambourine'],ohat:['909','808'],perc:['808 kit','Congas','Shakers'],bass:['Organ','FM','Sub'],chords:['Piano','Organ'],pad:['Strings','Choir'],arp:['Pluck','Bell'],lead:['Vox','Whistle','Square']}},
{fam:'House',name:'Tech house',sig:'Busy percussion, a bouncing bass and short stabs.',bpm:[124,128],swing:[.05,.12],modes:['natural minor','Dorian','Phrygian'],variety:[1,2],clapX:[0,2],hatN:[8,12],percN:[5,7],percSync:[4,8],bassN:[6,9],chordN:[2,3],leadN:[3,6],leadSync:[4,8],accent:['off','on'],
 inst:{kick:['909','Punch','House'],clap:['Clap 909','Snare','Rim'],hat:['909','Shaker','Tight'],ohat:['909','Sizzle'],perc:['Toms','Congas','Zaps','Woodblocks'],bass:['Saw','Square','Pluck','FM'],chords:['Stab','Pluck','Organ'],pad:['Drone','Warm'],arp:['Blip','Pluck'],lead:['Vox','Square','Pluck']}},
{fam:'House',name:'Acid house',sig:'A squelching 303-style bass line over 808 and 909 drums.',bpm:[120,126],swing:[.04,.12],modes:['natural minor','Phrygian'],ext:[3,3],variety:[1,2],bassN:[9,12],bassSync:[7,11],chordN:[1,3],leadN:[2,5],arpN:[4,8],
 inst:{kick:['909','808'],clap:['Clap 909','Clap 808'],hat:['909','808'],ohat:['909','808'],perc:['808 kit','Toms'],bass:['Acid'],chords:['Organ','Stab','Piano'],pad:['Warm','Drone'],arp:['Blip','Acid'],lead:['Square','Vox','Bell']}},
{fam:'House',name:'Progressive house',sig:'Long pads, a plucked arpeggio and a slow build.',bpm:[122,128],modes:['natural minor','Dorian','major'],ext:[4,4],variety:[3,4],kickX:[0,0],bassN:[6,10],bassSync:[6,10],leadN:[5,9],arpN:[8,14],
 inst:{kick:['Punch','House'],clap:['Clap 909','Layered'],hat:['Tight','Shaker'],ohat:['909','Sizzle'],perc:['Shakers','Congas','Tabla'],bass:['Pluck','Saw','Sub'],chords:['Pluck','Supersaw','Rhodes'],pad:['Strings','Warm','Glass','Choir'],arp:['Pluck','Bell','Glass'],lead:['Saw','Pluck','Bell','Whistle']}},
{fam:'Techno',name:'Minimal techno',sig:'Few sounds, small clicks and a lot of space.',plan:'techno',bpm:[124,130],swing:[0,.1],modes:['natural minor','Phrygian'],ext:[3,3],variety:[1,2],hatN:[4,8],ohN:[1,3],percN:[4,7],percSync:[4,8],bassN:[3,6],bassSync:[4,8],chordN:[1,2],chordSync:[3,7],leadN:[2,5],arpN:[3,6],
 inst:{kick:['Punch','808'],clap:['Rim','Snap','Clap 808'],hat:['Tight','808'],ohat:['Sizzle','808'],perc:['Woodblocks','Zaps','Clicks','808 kit'],bass:['Sub','Pluck','FM'],chords:['Dub','Pluck'],pad:['Drone','Noise'],arp:['Blip','Glass'],lead:['Pluck','Bell','Square']}},
{fam:'Techno',name:'Peak-time techno',sig:'A rumbling kick, a rolling bass and dark stabs.',plan:'techno',bpm:[130,136],swing:[0,.03],modes:['Phrygian','natural minor'],ext:[3,3],variety:[1,2],kickX:[0,2],hatN:[4,8],ohN:[4,4],bassN:[10,12],bassSync:[9,11],chordN:[1,3],chordSync:[3,7],leadN:[5,9],leadSync:[4,8],accent:['off','on'],
 inst:{kick:['Rumble','909','Hard'],clap:['Clap 909','Snare','Layered'],hat:['909','Tight'],ohat:['909','Ride'],perc:['Toms','Zaps','Clicks'],bass:['Saw','Reese','Sub'],chords:['Stab','Dub'],pad:['Drone','Noise','Strings'],arp:['Acid','Blip'],lead:['Saw','Square','Acid','Bell']}},
{fam:'Techno',name:'Hard techno',sig:'Very fast, with a distorted kick and rave stabs.',plan:'techno',bpm:[142,150],swing:[0,0],modes:['Phrygian','natural minor','harmonic minor'],ext:[3,3],variety:[1,2],ohN:[4,4],percN:[2,5],bassN:[10,12],bassSync:[9,11],chordN:[1,2],leadN:[3,6],arpN:[6,12],
 inst:{kick:['Hard','Rumble'],clap:['Snare','Layered','Clap 909'],hat:['909','Tight'],ohat:['Ride','909'],perc:['Toms','Zaps'],bass:['Reese','Saw'],chords:['Stab','Supersaw'],pad:['Drone','Noise'],arp:['Acid','Blip'],lead:['Acid','Square','Saw']}},
{fam:'Techno',name:'Dub techno',sig:'Echoing minor chords over a deep sub bass.',plan:'techno',bpm:[118,126],swing:[0,.08],modes:['natural minor','Dorian'],ext:[4,5],variety:[1,2],kickX:[0,0],hatN:[4,8],ohN:[1,3],percN:[3,5],bassN:[3,5],bassSync:[4,8],chordSync:[5,9],leadN:[2,4],arpN:[3,6],
 inst:{kick:['House','808','Punch'],clap:['Rim','Snap'],hat:['Tight','Shaker'],ohat:['Sizzle'],perc:['Clicks','Shakers','Woodblocks'],bass:['Sub'],chords:['Dub'],pad:['Noise','Warm','Drone'],arp:['Glass','Bell'],lead:['Bell','Pluck','Whistle']}},
{fam:'Techno',name:'Melodic techno',sig:'A long melody over plucked chords and wide pads.',plan:'techno',bpm:[122,126],swing:[0,.06],modes:['natural minor','Dorian'],ext:[4,4],variety:[3,4],percN:[3,5],percSync:[3,6],bassN:[6,10],bassSync:[6,10],chordN:[1,3],chordSync:[2,6],leadN:[8,12],
 inst:{kick:['Punch','Rumble'],clap:['Clap 909','Layered'],hat:['Tight','Shaker','909'],ohat:['909','Sizzle'],perc:['Shakers','Toms','Tabla'],bass:['Saw','Reese','Pluck'],chords:['Pluck','Supersaw'],pad:['Strings','Choir','Glass','Warm'],arp:['Pluck','Bell','Glass','Pizzicato'],lead:['Saw','Bell','Pluck','Whistle']}},
{fam:'Techno',name:'Microhouse',sig:'Sparse clicks, micro-percussion and a bouncy minimal groove.',plan:'techno',bpm:[122,126],swing:[.06,.14],modes:['natural minor','Dorian'],ext:[4,4],variety:[2,3],kickX:[0,1],hatN:[5,9],ohN:[1,3],percN:[5,8],percSync:[5,8],bassN:[4,7],bassSync:[5,8],chordN:[1,2],leadN:[2,4],arpN:[3,6],
 inst:{kick:['Punch','808'],clap:['Rim','Snap'],hat:['Tight','Shaker'],ohat:['Sizzle','808'],perc:['Clicks','Woodblocks','Zaps'],bass:['Sub','Pluck','FM'],chords:['Dub','Pluck'],pad:['Warm','Noise'],arp:['Blip','Glass'],lead:['Pluck','Bell']}},
{fam:'Techno',name:'Deep techno',sig:'Submerged chords, rolling sub bass and hypnotic dub textures.',plan:'techno',bpm:[120,126],swing:[0,.05],modes:['natural minor','Phrygian'],ext:[4,5],variety:[1,2],kickX:[0,0],hatN:[4,8],ohN:[2,3],percN:[3,5],bassN:[5,8],bassSync:[5,8],chordN:[1,3],chordSync:[4,8],leadN:[2,5],arpN:[4,8],
 inst:{kick:['Rumble','Punch'],clap:['Clap 808','Rim'],hat:['Tight','808'],ohat:['Sizzle','909'],perc:['Toms','Clicks','Shakers'],bass:['Sub','Reese'],chords:['Dub','Stab'],pad:['Drone','Noise','Warm'],arp:['Glass','Bell'],lead:['Bell','Whistle','Pluck']}},
{fam:'Trance',name:'Classic trance',sig:'A distorted sixteenth-note riff, an off-beat bass and snare-roll builds.',plan:'trance',bpm:[136,136],swing:[0,0],ext:[3,3],variety:[2,4],kickX:[0,0],clapX:[0,0],hatN:[8,14],ohN:[4,4],percN:[2,4],percSync:[3,6],bassModes:[[4,7,'off'],[12,10.5,'roll']],chordN:[6,10],chordSync:[2,6],leadN:[14,16],leadSync:[0,3],arpN:[10,16],arpPer:[3],riff:true,pump:1,
 inst:{kick:['Trance','909'],clap:['Clap 909','Layered'],hat:['909'],ohat:['909'],perc:['Shakers','808 kit'],bass:['Square','Saw'],chords:['Supersaw','Pluck'],pad:['Strings','Choir'],arp:['Blip','Pizzicato','Pluck'],lead:['Fuzz']}},
{fam:'Trance',name:'Uplifting trance',sig:'Wide supersaw chords, a rolling bass and a soaring lead.',plan:'trance',bpm:[136,140],swing:[0,0],ext:[3,3],variety:[4,4],kickX:[0,0],clapX:[0,0],hatN:[8,12],ohN:[4,4],percN:[2,4],bassModes:[[12,10.5,'roll'],[4,7,'off']],chordN:[6,10],chordSync:[2,6],leadN:[3,6],leadSync:[1,5],padSeg:[1,8],arpN:[12,16],arpPer:[3,4],pump:1,
 inst:{kick:['Trance','Punch'],clap:['Clap 909','Layered','Snare'],hat:['909','Tight'],ohat:['909'],perc:['Shakers'],bass:['Saw','Square','Pluck'],chords:['Supersaw'],pad:['Strings','Choir'],arp:['Pluck','Pizzicato','Bell'],lead:['Supersaw','Saw','Whistle']}},
{fam:'Trance',name:'Progressive trance',sig:'A steady groove, plucked melodies and long filter sweeps.',plan:'trance',bpm:[128,134],swing:[0,.03],modes:['natural minor','Dorian'],ext:[4,4],variety:[2,4],kickX:[0,0],percN:[3,5],bassModes:[[4,7,'off'],[12,10.5,'roll']],leadN:[6,10],padSeg:[1,2],arpN:[8,14],pump:1,
 inst:{kick:['Punch','Trance'],clap:['Clap 909','Layered'],hat:['Tight','Shaker','909'],ohat:['909','Sizzle'],perc:['Shakers','Tabla','Congas'],bass:['Pluck','Saw','Sub'],chords:['Pluck','Supersaw'],pad:['Strings','Glass','Warm'],arp:['Pluck','Glass','Bell'],lead:['Pluck','Saw','Bell']}},
{fam:'Trance',name:'Psytrance',sig:'Very fast, with a galloping one-note bass and squelchy leads.',plan:'trance',bpm:[140,146],swing:[0,0],modes:['Phrygian','harmonic minor'],ext:[3,3],variety:[1,1],kickX:[0,0],clapX:[0,0],ohN:[4,4],bassModes:[[12,10.5,'roll']],root:[.95,1],chordN:[1,2],leadN:[10,16],leadSync:[0,4],riff:true,leadStep:.9,arpN:[8,14],arpPer:[3,4],
 inst:{kick:['Psy'],clap:['Snare','Clap 909'],hat:['Tight','909'],ohat:['909'],perc:['Zaps','Tabla','Toms'],bass:['Psy'],chords:['Stab'],pad:['Drone','Noise'],arp:['Acid','Blip','Glass'],lead:['Acid','Square']}},
{fam:'Synthwave',name:'Synthwave',sig:'Retro 80s Juno pads, gated reverb snares and nostalgic leads.',plan:'house',bpm:[98,112],swing:[0,.04],modes:['natural minor','Dorian','major'],ext:[4,4],variety:[2,4],kickX:[0,1],hatN:[6,10],ohN:[2,4],percN:[2,4],bassN:[8,12],bassSync:[2,5],chordN:[2,4],leadN:[5,9],arpN:[8,14],
 inst:{kick:['808','Punch'],clap:['Gated 80s','Snare'],hat:['808','Tight'],ohat:['808','Sizzle'],perc:['Toms','808 kit'],bass:['Outrun','Saw','FM'],chords:['Supersaw','Piano','Pluck'],pad:['Juno','Strings','Warm'],arp:['Pluck','Blip','Bell'],lead:['Saw','Square','Whistle']}},
{fam:'Synthwave',name:'Outrun',sig:'Driving 16th-note saw basslines, gated snares and neon leads.',plan:'trance',bpm:[116,126],swing:[0,0],modes:['natural minor','harmonic minor'],ext:[3,4],variety:[2,3],kickX:[0,0],hatN:[8,12],ohN:[3,4],percN:[2,4],bassN:[12,16],bassSync:[0,3],chordN:[2,4],leadN:[6,10],arpN:[10,16],
 inst:{kick:['Punch','909'],clap:['Gated 80s','Layered'],hat:['Tight','909'],ohat:['909','Sizzle'],perc:['Toms','Zaps'],bass:['Outrun','Saw','Reese'],chords:['Supersaw','Stab'],pad:['Juno','Strings','Warm'],arp:['Blip','Pluck','Acid'],lead:['Supersaw','Saw','Fuzz']}},
{fam:'Synthwave',name:'Vaporwave',sig:'Slowed-down dreamy Rhodes, lush choirs and hazy nostalgia.',plan:'lofi',bpm:[76,88],swing:[.08,.18],modes:['major','Mixolydian','Dorian'],ext:[4,5],variety:[3,4],kickX:[0,1],hatN:[4,7],ohN:[1,2],percN:[2,4],bassN:[4,6],bassSync:[4,7],chordN:[2,4],leadN:[3,6],arpN:[4,8],
 inst:{kick:['808','House'],clap:['Gated 80s','Clap 808','Snap'],hat:['Shaker','808'],ohat:['Sizzle','808'],perc:['Shakers','Woodblocks'],bass:['Sub','FM','Organ'],chords:['Rhodes','Organ','Piano'],pad:['Juno','Choir','Warm'],arp:['Bell','Glass','Marimba'],lead:['Whistle','Vox','Bell']}},
{fam:'Ambient',name:'Ambient',sig:'Weightless Lydian pads, gentle bell arpeggios and zero beat pressure.',plan:'ambient',bpm:[68,80],swing:[0,.05],modes:['Lydian','Dorian','Mixolydian'],ext:[4,5],variety:[3,4],kickX:[0,0],hatN:[0,2],ohN:[0,1],percN:[1,3],bassN:[2,4],bassSync:[2,5],chordN:[1,3],leadN:[2,5],arpN:[4,8],
 inst:{kick:['808'],clap:['Snap'],hat:['Shaker'],ohat:['Sizzle'],perc:['Woodblocks','Shakers'],bass:['Sub','FM'],chords:['Rhodes','Dub','Pluck'],pad:['Space','Warm','Glass'],arp:['Shimmer','Glass','Bell'],lead:['Whistle','Bell','Vox']}},
{fam:'Ambient',name:'Drone',sig:'Deep sub harmonics, evolving textures and meditative stillness.',plan:'ambient',bpm:[56,68],swing:[0,0],modes:['Phrygian','natural minor'],ext:[3,4],variety:[1,2],kickX:[0,0],hatN:[0,0],ohN:[0,0],percN:[1,2],bassN:[1,3],bassSync:[1,3],chordN:[1,2],leadN:[1,3],arpN:[2,4],
 inst:{kick:['808'],clap:['Rim'],hat:['Tight'],ohat:['Sizzle'],perc:['Clicks'],bass:['Sub','Reese'],chords:['Dub'],pad:['Drone','Space','Noise'],arp:['Shimmer','Glass'],lead:['Bell','Whistle']}},
{fam:'Ambient',name:'Space ambient',sig:'Cosmic glass pads, echoing shimmer chimes and drifting Lydian melodies.',plan:'ambient',bpm:[72,84],swing:[0,0],modes:['Lydian','Dorian','natural minor'],ext:[4,5],variety:[2,4],kickX:[0,0],hatN:[0,2],ohN:[0,1],percN:[1,3],bassN:[2,4],bassSync:[2,5],chordN:[2,3],leadN:[3,6],arpN:[6,10],
 inst:{kick:['808'],clap:['Snap'],hat:['Shaker'],ohat:['Sizzle'],perc:['Clicks','Woodblocks'],bass:['Sub','FM'],chords:['Dub','Rhodes'],pad:['Space','Glass','Choir'],arp:['Shimmer','Glass','Bell'],lead:['Bell','Whistle','Pluck']}},
{fam:'Hard',name:'Hardstyle',sig:'Pounding tok-and-tail kicks, reverse basslines and euphoric supersaws.',plan:'trance',bpm:[148,152],swing:[0,0],modes:['natural minor','harmonic minor','Phrygian'],ext:[3,3],variety:[2,4],kickX:[0,0],clapX:[0,0],hatN:[6,10],ohN:[4,4],percN:[2,4],bassModes:[[4,7,'off'],[12,10.5,'roll']],chordN:[4,8],chordSync:[2,5],leadN:[8,14],arpN:[10,16],pump:1,
 inst:{kick:['Hardstyle','Hard'],clap:['Snare','Layered'],hat:['909','Tight'],ohat:['909','Ride'],perc:['Toms','Zaps'],bass:['Reverse','Reese','Psy'],chords:['Supersaw','Stab'],pad:['Strings','Choir'],arp:['Blip','Pluck','Acid'],lead:['Screech','Supersaw','Fuzz']}},
{fam:'Hard',name:'Schranz / Hardtech',sig:'Relentless industrial 150+ BPM pressure, metallic percussion and screeches.',plan:'techno',bpm:[148,156],swing:[0,0],modes:['Phrygian','harmonic minor'],ext:[3,3],variety:[1,2],kickX:[0,2],hatN:[8,14],ohN:[4,4],percN:[4,7],percSync:[4,8],bassN:[12,16],bassSync:[8,12],chordN:[1,3],leadN:[4,8],arpN:[8,14],
 inst:{kick:['Hard','Hardstyle','Rumble'],clap:['Snare','Layered'],hat:['909','Tight'],ohat:['Ride','909'],perc:['Zaps','Clicks','Toms'],bass:['Reese','Reverse','Acid'],chords:['Stab'],pad:['Noise','Drone'],arp:['Acid','Blip'],lead:['Screech','Acid','Fuzz']}}
].map(s=>Object.assign({},DEF,s));

function makeGenome(seed,want){
  const r=rngFrom(seed*7919+13),u=r(),fam=want&&want.indexOf('fam:')===0?want.slice(4):'',pool=fam?STYLES.filter(x=>x.fam===fam):STYLES,st=STYLES.find(x=>x.name===want)||pool[Math.floor(u*pool.length)];
  const mode=pick(r,st.modes),pc=ri(r,0,11),R=k=>ri(r,st[k][0],st[k][1]);
  const G={seed,style:st.name,fam:st.fam,plan:st.plan,mode,scale:SCALES[mode],pc,bad:BAD[mode],bpm:R('bpm'),swing:rf(r,st.swing[0],st.swing[1]),ext:R('ext'),variety:R('variety'),
    kickX:R('kickX'),clapX:R('clapX'),hatN:R('hatN'),ohN:R('ohN'),percN:R('percN'),percSync:R('percSync'),bassN:R('bassN'),bassSync:R('bassSync'),chordN:R('chordN'),chordSync:R('chordSync'),leadN:R('leadN'),leadSync:R('leadSync'),
    padSeg:pick(r,st.padSeg),padCover:rf(r,.7,1),arpN:R('arpN'),arpPer:pick(r,st.arpPer),arpDir:pick(r,['up','down','updown','free']),
    bassRootShare:st.root?rf(r,st.root[0],st.root[1]):rf(r,.6,.9),taste:[0,1,2,3,4,5,6].map(()=>rf(r,.4,1)),move:[.4,.8,.7,1,.85,.85,.9].map(v=>v*rf(r,.7,1)),
    hatAccent:pick(r,st.accent),percMain:ri(r,1,3),percShare:rf(r,.35,.6),crowd:5,lateLead:r()<.5,fillKind:ri(r,0,1),percPan:(r()<.5?-1:1)*rf(r,.2,.45),duck:rf(r,.25,.5),
    feel:{hat:rf(r,.004,.012),clap:rf(r,-.008,-.002),perc:rf(r,0,.01),bass:rf(r,0,.006)},inst:{},br:{}};
  IDS.forEach(id=>{G.inst[id]=pick(r,st.inst[id]);G.br[id]=rf(r,.8,1.3)});
  if(mode==='Phrygian')G.ext=Math.min(4,G.ext);if(mode==='harmonic minor')G.ext=3;
  G.riff=!!st.riff;G.leadStep=st.leadStep||(st.riff?.45:1.5);
  if(st.bassModes){const m=pick(r,st.bassModes);G.bassN=m[0];G.bassSync=m[1];G.bassShape=m[2]}
  if(st.pump)G.duck*=.75;
  G.taste[0]=1;G.bad.forEach(d=>{G.taste[d]=0});G.allowed=[0,1,2,3,4,5,6].filter(d=>G.bad.indexOf(d)<0);
  G.low=28+((pc-4+12)%12);G.kickHz=mtof(G.low);G.chordTonic=48+pc;G.leadBase=pc<=5?60+pc:48+pc;
  G.bassGate=G.bassN>=10?.9:rf(r,1,2);
  G.keyName=NOTE[pc]+' '+(mode==='natural minor'?'minor':mode);
  return G}

const randBin=(r,n)=>{const p=Array(16).fill(0);let k=0,g=0;while(k<n&&g++<200){const i=ri(r,0,15);if(!p[i]){p[i]=1;k++}}return p};
const randLvl=(r,n)=>randBin(r,n).map(x=>x?ri(r,1,3):0);
const flip=(p,r)=>{const q=p.slice(),m=r();
  if(m<.5){const i=ri(r,0,15);q[i]=q[i]?0:1}
  else if(m<.85){const on=[];for(let i=0;i<16;i++)if(q[i])on.push(i);if(on.length){const i=pick(r,on),j=(i+(r()<.5?1:15))%16;q[i]=0;q[j]=1}else q[ri(r,0,15)]=1}
  else{const i=ri(r,0,15),j=ri(r,0,15);q[i]=q[i]?0:1;q[j]=q[j]?0:1}
  return q};
const flipL=(p,r)=>{const q=p.slice(),m=r();
  if(m<.5){const i=ri(r,0,15);q[i]=q[i]?0:ri(r,1,3)}
  else if(m<.85){const on=[];for(let i=0;i<16;i++)if(q[i])on.push(i);if(on.length){const i=pick(r,on),j=(i+(r()<.5?1:15))%16;if(!q[j]){q[j]=q[i];q[i]=0}else q[i]=ri(r,1,3)}else q[ri(r,0,15)]=ri(r,1,3)}
  else{for(let k=0;k<2;k++){const i=ri(r,0,15);q[i]=q[i]?0:ri(r,1,3)}}
  return q};
// neighbours: flip one step, or move one hit to any empty step
const binN=p=>{const out=[];for(let i=0;i<16;i++){const q=p.slice();q[i]=q[i]?0:1;out.push(q);if(p[i])for(let j=0;j<16;j++)if(!p[j]){const m=p.slice();m[i]=0;m[j]=1;out.push(m)}}return out};
const lvlN=p=>{const out=[];for(let i=0;i<16;i++){for(let v=0;v<4;v++)if(v!==p[i]){const q=p.slice();q[i]=v;out.push(q)}if(p[i])for(const d of[1,15]){const j=(i+d)%16;if(!p[j]){const m=p.slice();m[j]=p[i];m[i]=0;out.push(m)}}}return out};
const idxN=(p,top)=>{const out=[];for(let i=0;i<16;i++){for(let v=-1;v<=top;v++)if(v!==p[i]){const q=p.slice();q[i]=v;out.push(q)}if(p[i]>=0)for(let j=0;j<16;j++)if(p[j]<0){const m=p.slice();m[j]=p[i];m[i]=-1;out.push(m)}}return out};
// whole-pattern proposals for the arpeggio: one cell in the run's shape, tiled across the bar, with a few rest patterns
function arpSeeds(G){const k=G.arpPer,d=G.arpDir,out=[];
  for(let s0=0;s0<3;s0++){const cell=[];for(let j=0;j<k;j++)cell.push((d==='up'?s0+j:d==='down'?s0+k-1-j:d==='updown'?s0+(j<k/2?j:k-j):s0+(j%2?(j+3)/2:j/2))%6);
    for(const m of[j=>true,j=>j!==k-1,j=>j%2===0,j=>j!==1,j=>j===0,j=>j<=1])out.push(Array.from({length:16},(x,i)=>m(i%k)?cell[i%k]:-1))}
  return out}
// whole-pattern proposals for the pad: one held chord of each length, and even pulses at two widths
const PADSEEDS=(()=>{const out=[];for(let n=8;n<=16;n++)out.push(Array.from({length:16},(x,i)=>i<n?1:0));
  for(const k of[2,4,8])for(const d of[.5,.75])out.push(Array.from({length:16},(x,i)=>(i%(16/k))<Math.max(1,Math.round(16/k*d))?1:0));return out})();
// plural already defined in config.js
const SYNC_WHY='Some notes land on weak steps and skip strong ones. A medium amount gives the strongest wish to move.';

// ---- rules that look across layers (second pass) ----
function velAt(id,p,s,G){const i=s%16;switch(id){
  case'kick':case'ohat':return p[i]?1:0;
  case'clap':case'hat':return LV[p[i]];
  case'perc':return p[i]?.8:0;
  case'bass':case'arp':return p[i]>=0?1:0;
  case'chords':return p.hit[i]?1:0;
  case'pad':return p[i]?.5:0;
  default:return((p[i]>=0?1:0)+(p[i+16]>=0?1:0))/2}}
function clash(id,p,c){const F=c.F,me=F[id];let tot=0;for(const x of me)tot+=x;if(!tot)return 0;const n=id==='lead'?32:16;let cov=0,w=0;
  for(let s=0;s<n;s++){const v=id==='lead'?(p[s]>=0?1:0):velAt(id,p,s,c.G);if(v<=0)continue;w+=v;
    for(let b=0;b<6;b++){let o=0;for(const k of IDS){if(k===id||!c.pat[k])continue;const u=velAt(k,c.pat[k],s,c.G);if(u>0)o+=u*F[k][b]}cov+=Math.min(v*me[b],o)}}
  return w?cov/(w*tot):0}
function crowdShare(id,p,c){const n=id==='lead'?32:16;let hits=0,bad=0;
  for(let s=0;s<n;s++){const v=id==='lead'?p[s]>=0:velAt(id,p,s,c.G)>0;if(!v)continue;hits++;let o=0;
    for(const k of IDS){if(k===id||k==='pad'||!c.pat[k])continue;if(velAt(k,c.pat[k],s,c.G)>0)o++}if(o>=c.G.crowd)bad++}
  return hits?bad/hits:0}
const MIX={n:'Clear mix',w:2,two:true,src:'plomp',why:'Uses the spectrum measured from the live sound. A hit scores lower when another instrument fills the same frequency band on the same step.',f:(p,c,L)=>1-clash(L.id,p,c)};
const CROWD={n:'Not too crowded',w:2,two:true,why:G=>'A step sounds cluttered when many instruments hit at once. This rule counts hits that land where '+G.crowd+' or more other instruments play.',f:(p,c,L)=>1-crowdShare(L.id,p,c)};
const ANSWER={n:'Answers the chords',w:1.5,two:true,src:'butler',why:'The lead plays in the gaps between chord hits, like a call and a reply.',f:(p,c)=>{let n=0,k=0;for(let s=0;s<32;s++)if(p[s]>=0){n++;if(c.pat.chords.hit[s%16])k++}return n?1-k/n:0}};
const ROOM={n:'Leaves room for the lead',w:1.5,two:true,src:'butler',why:'The arpeggio plays where the lead melody rests.',f:(p,c)=>{const ld=c.pat.lead;if(!ld)return 1;let n=0,k=0;for(let s=0;s<16;s++)if(p[s]>=0){n++;k+=((ld[s]>=0?1:0)+(ld[s+16]>=0?1:0))/2}return n?1-k/n:0}};

const LAYERS=[
{id:'kick',name:'Kick',long:'kick drum',K:6,rounds:2,minBars:2,maxBars:5,
 init:r=>randBin(r,ri(r,3,6)),mutate:(p,r)=>flip(p,r),neigh:p=>binN(p),
 rules:[
  {n:'Four on the floor',w:4,src:'butler',why:'A kick on every beat is the base of house, techno and trance.',f:p=>(p[0]+p[4]+p[8]+p[12])/4},
  {n:'Few extra kicks',w:2,why:G=>'This run allows '+plural(G.kickX,'extra kick')+' per bar. More would crowd the low end.',f:(p,c)=>near(cnt(p)-(p[0]+p[4]+p[8]+p[12]),c.G.kickX,2)},
  {n:'Room to ring',w:1.5,why:'No kick lands right after another kick. Each hit needs room for its low tail.',f:p=>{let k=0,n=0;for(let i=0;i<16;i++)if(p[i]){n++;if(p[(i+15)%16])k++}return n?1-k/n:0}},
  {n:'Extras lead into a beat',w:1,why:'An extra kick sounds best just before a beat, as a pickup.',f:p=>{let e=0,g=0;for(let i=0;i<16;i++)if(p[i]&&i%4){e++;if(i%4>=2)g++}return e?g/e:1}}]},
{id:'clap',name:'Clap',long:'clap or snare',K:6,rounds:2,minBars:2,maxBars:5,
 init:r=>randLvl(r,ri(r,2,4)),mutate:(p,r)=>flipL(p,r),neigh:p=>lvlN(p),
 rules:[
  {n:'Backbeat',w:4,src:'butler',why:'Loud hits on beats 2 and 4 answer the kick on beats 1 and 3.',f:p=>(p[4]+p[12])/6},
  {n:'Off the downbeats',w:2,why:'Beats 1 and 3 stay clear, so the kick and the clap take turns.',f:p=>{const n=cnt(p);return n?1-(has(p,0)+has(p,8))/n:0}},
  {n:'Ghost hits',w:1.5,why:G=>'This run wants '+plural(G.clapX,'quiet extra hit')+' per bar.',f:(p,c)=>near(cnt(p)-has(p,4)-has(p,12),c.G.clapX,2)},
  {n:'Ghosts stay soft',w:1,src:'witek',why:'Extra hits sit on weak sixteenth notes and play softly. That adds light syncopation.',f:p=>{let e=0,g=0;for(let i=0;i<16;i++)if(p[i]&&i!==4&&i!==12){e++;g+=(i%2?.5:0)+(p[i]===1?.5:0)}return e?g/e:1}}]},
{id:'hat',name:'Hats',long:'closed hi-hat',K:8,rounds:2,minBars:3,maxBars:6,
 init:r=>randLvl(r,ri(r,4,9)),mutate:(p,r)=>flipL(p,r),neigh:p=>lvlN(p),
 rules:[
  {n:'Fills the gaps',w:3,src:'butler',why:'Hats on the off-beats sit between the kicks, so the two parts interlock.',f:p=>(has(p,2)+has(p,6)+has(p,10)+has(p,14))/4},
  {n:'Right amount',w:2,why:G=>'This run wants about '+plural(G.hatN,'hat')+' per bar.',f:(p,c)=>near(cnt(p),c.G.hatN,5)},
  {n:'Evenly spread',w:2,src:'toussaint',why:'Hits are spaced as evenly as the grid allows. Many traditional rhythms work this way.',f:p=>evenness(p)},
  {n:'Repeats each half bar',w:1,src:'butler',why:'A short pattern that repeats is easy to lock onto.',f:p=>{let s=0;for(let i=0;i<8;i++)if(has(p,i)===has(p,i+8))s++;return s/8}},
  {n:'Loud and soft',w:2,why:G=>'The loudest hats fall on the '+(G.hatAccent==='on'?'beats':'off-beats')+'. The sixteenth notes between them play softly.',f:(p,c)=>{let n=0,s=0;const on=c.G.hatAccent==='on';for(let i=0;i<16;i++)if(p[i]){n++;const ideal=i%2?1:((i%4===0)===on?3:2);s+=1-Math.abs(p[i]-ideal)/2}return n?s/n:0}}],
 rules2:[MIX,CROWD]},
{id:'ohat',name:'Open hat',long:'open hi-hat',K:6,rounds:2,minBars:2,maxBars:4,
 init:r=>randBin(r,ri(r,1,4)),mutate:(p,r)=>flip(p,r),neigh:p=>binN(p),
 rules:[
  {n:'On the off-beat',w:3,src:'butler',why:'The open hat rings halfway between two kicks. That is the classic house lift.',f:p=>{const n=cnt(p);return n?(p[2]+p[6]+p[10]+p[14])/n:0}},
  {n:'Right amount',w:2,why:G=>'This run wants '+plural(G.ohN,'open hat')+' per bar.',f:(p,c)=>near(cnt(p),c.G.ohN,2)},
  {n:'Clear of kick and clap',w:2,why:'It never lands on a kick or a clap, so each hit stays clear.',f:(p,c)=>{let n=0,k=0;for(let i=0;i<16;i++)if(p[i]){n++;if(c.pat.kick[i]||c.pat.clap[i])k++}return n?1-k/n:0}}]},
{id:'perc',name:'Perc',long:'percussion kit',pitch:true,K:8,rounds:2,minBars:3,maxBars:6,
 init:r=>randLvl(r,ri(r,2,7)),mutate:(p,r)=>flipL(p,r),neigh:p=>lvlN(p),
 rules:[
  {n:'Evenly spread',w:2,src:'toussaint',why:'Hits are spaced as evenly as the grid allows.',f:p=>evenness(p)},
  {n:'Medium syncopation',w:2,src:'witek',why:SYNC_WHY,f:(p,c)=>cnt(p)?near(sync(p),c.G.percSync,4):0},
  {n:'Fills empty space',w:2,src:'butler',why:'Hits go where the kick and the clap are silent.',f:(p,c)=>{let n=0,k=0;for(let i=0;i<16;i++)if(p[i]){n++;if(c.pat.kick[i]||c.pat.clap[i])k++}return n?1-k/n:0}},
  {n:'Right amount',w:1.5,why:G=>'This run wants about '+plural(G.percN,'hit')+' per bar.',f:(p,c)=>near(cnt(p),c.G.percN,2)},
  {n:'Uses the kit',w:1.5,why:G=>'The kit has three drums: low, middle and high. The part moves between them. About '+Math.round(G.percShare*100)+'% of the hits use the '+['low','middle','high'][G.percMain-1]+' drum.',f:(p,c)=>{let n=0,m=0;const u={};for(let i=0;i<16;i++)if(p[i]){n++;u[p[i]]=1;if(p[i]===c.G.percMain)m++}return n?.5*Math.min(1,Object.keys(u).length/Math.min(3,n))+.5*near(m/n,c.G.percShare,.6):0}}],
 rules2:[MIX,CROWD]},
{id:'bass',name:'Bass',long:'bass line',pitch:true,K:8,rounds:2,minBars:3,maxBars:7,
 init:r=>{const p=Array(16).fill(-1),n=ri(r,3,8);for(let k=0;k<n;k++)p[ri(r,0,15)]=r()<.6?0:ri(r,1,3);return p},
 mutate:(p,r)=>{const q=p.slice(),i=ri(r,0,15),m=r();
  if(q[i]<0)q[i]=r()<.6?0:ri(r,1,3);
  else if(m<.45)q[i]=-1;
  else if(m<.75)q[i]=r()<.5?0:ri(r,1,3);
  else{const j=(i+(r()<.5?1:15))%16;if(q[j]<0)q[j]=q[i];q[i]=-1}
  return q},
 neigh:p=>idxN(p,3),
 rules:[
  {n:'Leaves room for the kick',w:3,src:'plomp',why:'Kick and bass share the lowest band. Low sounds that sit close in pitch blur each other, so the bass plays where the kick is silent.',f:(p,c)=>{let n=0,k=0;for(let i=0;i<16;i++)if(p[i]>=0){n++;if(c.pat.kick[i])k++}return n?1-k/n:0}},
  {n:'Root first',w:2.5,src:'krumhansl',why:'The root is the most stable note of a chord. The bass plays it most of the time and adds the fifth or third for colour.',f:(p,c)=>{let n=0,rt=0,first=-1;for(let i=0;i<16;i++)if(p[i]>=0){if(first<0)first=p[i];n++;if(p[i]===0||p[i]===2)rt++}if(!n)return 0;return near(rt/n,c.G.bassRootShare,.4)*((first===0||first===2)?1:.7)}},
  {n:'Right amount',w:2,why:G=>'This run wants about '+plural(G.bassN,'bass note')+' per bar.',f:(p,c)=>near(cnt(bin(p)),c.G.bassN,4)},
  {n:'Push and pull',w:2,src:'witek',why:SYNC_WHY,f:(p,c)=>{const b=bin(p);return cnt(b)?near(sync(b),c.G.bassSync,5):0}}],
 rulesR:[{n:'Bass shape',w:4,why:G=>G.bassShape==='roll'?'This run uses a rolling bass. It plays every sixteenth note between the kicks.':'This run uses an off-beat bass. It plays one note halfway between each pair of kicks.',f:(p,c)=>{const roll=c.G.bassShape==='roll';let on=0,off=0;for(let i=0;i<16;i++)if(p[i]>=0){if(roll?i%4!==0:i%4===2)on++;else off++}return on?on/(roll?12:4)*on/(on+off):0}}],
 rules2:[MIX]},
{id:'chords',name:'Chords',long:'chords',K:8,rounds:2,minBars:4,maxBars:8,
 init:(r,c)=>({roots:[0,1,2,3].map(()=>pick(r,c.G.allowed)),inv:[0,1,2,3].map(()=>ri(r,0,2)),hit:randBin(r,ri(r,1,4))}),
 mutate:(p,r,c)=>{const q={roots:p.roots.slice(),inv:p.inv.slice(),hit:p.hit},m=r();
  if(m<.35)q.hit=flip(p.hit,r);
  else if(m<.72)q.roots[ri(r,0,3)]=pick(r,c.G.allowed);
  else if(m<.84){const i=ri(r,1,3);q.roots[i]=q.roots[i-1];q.inv[i]=q.inv[i-1]}
  else q.inv[ri(r,0,3)]=ri(r,0,2);
  return q},
 neigh:(p,c)=>{const out=binN(p.hit).map(h=>({roots:p.roots,inv:p.inv,hit:h}));for(let i=0;i<4;i++){for(const d of c.G.allowed)if(d!==p.roots[i]){const r=p.roots.slice();r[i]=d;out.push({roots:r,inv:p.inv,hit:p.hit})}for(let v=0;v<3;v++)if(v!==p.inv[i]){const n=p.inv.slice();n[i]=v;out.push({roots:p.roots,inv:n,hit:p.hit})}if(i>0&&p.roots[i]!==p.roots[i-1]){const r=p.roots.slice(),n=p.inv.slice();r[i]=r[i-1];n[i]=n[i-1];out.push({roots:r,inv:n,hit:p.hit})}}
  for(const x of new Set(p.roots))for(const y of c.G.allowed)if(y!==x)out.push({roots:p.roots.map(v=>v===x?y:v),inv:p.inv,hit:p.hit});
  for(let k=1;k<4;k++)out.push({roots:p.roots.map((v,i)=>p.roots[(i+k)%4]),inv:p.inv.map((v,i)=>p.inv[(i+k)%4]),hit:p.hit});
  return out},
 rules:[
  {n:'Starts at home',w:3,src:'krumhansl',why:'Bar 1 uses the home chord, so the ear knows the key.',f:p=>p.roots[0]===0?1:0},
  {n:'Strong root moves',w:2.5,src:'tymoczko',why:'Chord roots move by a step, a third or a fourth. Each run weighs these moves a little differently.',f:(p,c)=>{let s=0,n=0;for(let i=0;i<4;i++){const a=p.roots[i],b=p.roots[(i+1)%4];if(a!==b){s+=c.G.move[(b-a+7)%7];n++}}return n?s/n:1}},
  {n:'Smooth voice leading',w:2.5,src:'tymoczko',why:'Each note of a chord moves the shortest way to a note of the next chord.',f:(p,c)=>{const v=p.roots.map((x,i)=>voicing(x,p.inv[i],c.G));let s=0,n=0;for(let i=0;i<4;i++){const j=(i+1)%4;if(p.roots[i]!==p.roots[j]||p.inv[i]!==p.inv[j]){s+=vlDist(v[i],v[j]);n++}}return n?c01(1-(s/n-1)/3):1}},
  {n:'Right amount of change',w:2,why:G=>'This run wants '+plural(G.variety,'different chord')+' in its 4-bar loop.',f:(p,c)=>near(new Set(p.roots).size,c.G.variety,2)},
  {n:"This run's taste",w:1.5,why:'Each run prefers some chords at random. That is one reason runs differ. Every chord stays in the scale.',f:(p,c)=>(c.G.taste[p.roots[1]]+c.G.taste[p.roots[2]]+c.G.taste[p.roots[3]])/3},
  {n:'Chord rhythm',w:2,src:'witek',why:G=>'This part plays short chord hits. This run wants about '+G.chordN+' per bar, placed off the beat. The pad holds the long chords.',f:(p,c)=>{const n=cnt(p.hit);return n?.5*near(n,c.G.chordN,3)+.5*near(sync(p.hit),c.G.chordSync,5):0}}],
 rules2:[MIX,CROWD]},
{id:'pad',name:'Pad',long:'pad',K:6,rounds:2,minBars:2,maxBars:4,
 init:r=>randBin(r,ri(r,6,14)),mutate:(p,r)=>flip(p,r),neigh:p=>binN(p).concat(PADSEEDS),
 rules:[
  {n:'Starts with the bar',w:2,why:'The pad begins on the first beat, so each chord change is clear.',f:p=>p[0]?1:0},
  {n:'Right shape',w:3,why:G=>G.padSeg===1?'This run holds one long chord per bar.':'This run chops the pad into '+G.padSeg+' pulses per bar. Producers call this a gate.',f:(p,c)=>{let s=0;for(let i=0;i<16;i++)if(p[i]&&(i===0||!p[i-1]))s++;return s?near(s,c.G.padSeg,2):0}},
  {n:'Mostly sounding',w:2,why:G=>'The pad sounds for about '+Math.round((G.padSeg>=4?.5:G.padCover)*100)+'% of the bar. The rest is a breath before the next chord.',f:(p,c)=>near(cnt(p)/16,c.G.padSeg>=4?.5:c.G.padCover,.4)},
  {n:'Even pulses',w:2,src:'toussaint',why:'When the pad is chopped, the pulses start at even distances.',f:p=>{const st=p.map((x,i)=>x&&(i===0||!p[i-1])?1:0);return cnt(st)>1?evenness(st):1}}]},
{id:'arp',name:'Arp',long:'arpeggio',pitch:true,K:8,rounds:2,minBars:3,maxBars:6,
 init:r=>{const p=Array(16).fill(-1),n=ri(r,4,12);for(let k=0;k<n;k++)p[ri(r,0,15)]=ri(r,0,5);return p},
 mutate:(p,r)=>{const q=p.slice(),i=ri(r,0,15);q[i]=q[i]<0||r()<.5?ri(r,0,5):-1;return q},
 neigh:(p,c)=>idxN(p,5).concat(arpSeeds(c.G)),
 rules:[
  {n:'Right amount',w:3,why:G=>'This run wants about '+plural(G.arpN,'note')+' per bar.',f:(p,c)=>near(cnt(bin(p)),c.G.arpN,4)},
  {n:'Follows a shape',w:2.5,why:G=>({up:'This run climbs the chord from low to high, then starts again.',down:'This run falls through the chord from high to low, then starts again.',updown:'This run moves one chord note at a time, up and then down.',free:'This run skips around the chord and never repeats a note twice in a row.'})[G.arpDir],f:(p,c)=>{const v=p.filter(x=>x>=0),d=c.G.arpDir;if(v.length<2)return 0;let ok=0;for(let i=0;i<v.length;i++){const x=v[(i+1)%v.length]-v[i];if(d==='up'?(x===1||x<=-2):d==='down'?(x===-1||x>=2):d==='updown'?Math.abs(x)===1:(x!==0&&Math.abs(x)<=3))ok++}return ok/v.length}},
  {n:'Repeating cell',w:2,src:'butler',why:G=>'The pattern repeats every '+G.arpPer+' steps.'+(G.arpPer===3?' That cuts across the four-beat bar. It is a common device in techno and trance.':''),f:(p,c)=>{const k=c.G.arpPer;let s=0;for(let i=0;i<16-k;i++)if(p[i]===p[i+k])s++;return s/(16-k)}},
  {n:'Uses the range',w:1,why:'The arpeggio uses at least three different chord notes.',f:p=>Math.min(1,new Set(p.filter(x=>x>=0)).size/3)}],
 rules2:[MIX,CROWD,ROOM],rules2r:[MIX]},
{id:'lead',name:'Lead',long:'lead melody',pitch:true,K:8,rounds:3,minBars:4,maxBars:8,
 init:(r,c)=>{const p=Array(32).fill(-1),riff=!!(c&&c.G.riff),n=riff?ri(r,22,30):ri(r,6,14);let d=pick(r,[0,2,4,7]);for(let k=0;k<n;k++){d=Math.max(0,Math.min(9,d+(riff&&r()<.7?0:ri(r,-2,2))));p[ri(r,0,31)]=d}return p},
 mutate:(p,r)=>{const q=p.slice(),i=ri(r,0,31),m=r();
  if(m<.12){const j=ri(r,0,15);q[j+16]=q[j];return q}
  if(q[i]<0){let prev=-1;for(let k=1;k<32;k++){const v=q[(i-k+32)%32];if(v>=0){prev=v;break}}q[i]=prev<0?pick(r,[0,2,4,7]):Math.max(0,Math.min(9,prev+ri(r,-2,2)))}
  else if(m<.5)q[i]=-1;
  else q[i]=Math.max(0,Math.min(9,q[i]+pick(r,[-2,-1,1,2])));
  return q},
 neigh:p=>{const out=[];for(let i=0;i<32;i++){for(let v=-1;v<10;v++)if(v!==p[i]){const q=p.slice();q[i]=v;out.push(q)}}for(let j=0;j<16;j++)if(p[j]!==p[j+16]){const a=p.slice();a[j+16]=p[j];out.push(a);const b=p.slice();b[j]=p[j+16];out.push(b)}return out},
 rules:[
  {n:'Fits the chords',w:3,src:'plomp',why:'Notes on strong beats belong to the chord. Notes one semitone above a chord note are avoided because they sound rough.',f:(p,c)=>{const pr=c.pat.chords?c.pat.chords.roots:[0,0,0,0],G=c.G;let s=0,w=0;for(let b=0;b<4;b++){const pcs=chordDegs(pr[b],G).map(d=>((semi(d,G)%12)+12)%12),o=(b%2)*16;for(let i=0;i<16;i++){const v=p[o+i];if(v<0)continue;const n=G.scale[v%7];let fit=.6;if(pcs.includes(n))fit=1;else if(pcs.some(x=>(n-x+12)%12===1))fit=.1;s+=fit*W[i];w+=W[i]}}return w?s/w:0}},
  {n:'Small steps',w:2,src:'huron',why:G=>G.leadStep<.6?'This style drives one note in fast sixteenths. Most notes repeat the one before, and the line moves only now and then.':'Most melodies move by small steps. That makes the notes sound like one line.',f:(p,c)=>{const v=p.filter(x=>x>=0);if(v.length<2)return 0;let d=0;for(let i=0;i<v.length;i++)d+=Math.abs(v[(i+1)%v.length]-v[i]);return near(d/v.length,c.G.leadStep,c.G.riff?1.2:2.5)}},
  {n:'Question and answer',w:2.5,src:'caplin',why:'The melody lasts two bars. Bar 1 asks: it ends away from the home note. Bar 2 answers with a similar rhythm and ends on the home note.',f:p=>{let r=0,qe=-1,ae=-1;for(let i=0;i<16;i++){if((p[i]>=0)===(p[i+16]>=0))r++;if(p[i]>=0)qe=p[i];if(p[i+16]>=0)ae=p[i+16]}const qs=qe<0?0:(qe%7===0?.3:1),as=ae<0?0:(ae%7===0?1:(ae%7===2||ae%7===4)?.6:.2);return .4*near(r/16,.8,.6)+.3*qs+.3*as}},
  {n:'Right amount',w:1.5,wr:5,why:G=>'This run wants about '+plural(G.leadN,'note')+' per bar.',f:(p,c)=>near(cnt(bin(p))/2,c.G.leadN,4)},
  {n:'Push and pull',w:1.5,src:'witek',why:SYNC_WHY,f:(p,c)=>{let s=0;for(let h=0;h<2;h++){const b=bin(p.slice(h*16,h*16+16));s+=cnt(b)?near(sync(b),c.G.leadSync,5):0}return s/2}}],
 rules2:[MIX,CROWD,ANSWER],rules2r:[MIX]}
];

function rulesOf(L,pass,G){const b=G&&G.bassShape&&L.rulesR?L.rules.concat(L.rulesR):L.rules;return pass===2&&L.rules2?b.concat(G&&G.riff&&L.rules2r?L.rules2r:L.rules2):b}
function evalPat(L,p,ctx){const R=rulesOf(L,ctx.pass,ctx.G),riff=ctx.G.riff,parts=R.map(r=>c01(r.f(p,ctx,L)));let s=0,w=0;R.forEach((r,i)=>{const k=riff&&r.wr||r.w;s+=k*parts[i];w+=k});return{total:s/w,parts}}
function newSearch(i,ctx,rng){const L=LAYERS[i],two=ctx.pass===2,pat=two?ctx.pat[L.id]:L.init(rng,ctx),sc=evalPat(L,pat,ctx);
  return{L,i,pass:two?2:1,pat,score:sc.total,parts:sc.parts,cands:[],tried:1,bars:1,stale:0,done:false,min:two?1:L.minBars,max:two?4:L.maxBars}}
function round(S,ctx,rng){const cs=S.L.neigh(S.pat,ctx);for(let k=0;k<S.L.K;k++)cs.push(S.L.mutate(S.L.mutate(S.pat,rng,ctx),rng,ctx));
  let best=null,bs=-1,ties=0;
  for(const m of cs){const sc=evalPat(S.L,m,ctx);S.cands.push(sc.total);S.tried++;if(sc.total>bs+1e-9){best={m,sc};bs=sc.total;ties=1}else if(sc.total>bs-1e-9&&rng()<1/++ties)best={m,sc}}
  if(bs>S.score+1e-9){S.pat=best.m;S.score=bs;S.parts=best.sc.parts;return true}return false}
function polish(S,ctx,rng){let n=0;while(n++<40&&round(S,ctx,rng));S.done=true}
function stepSearch(S,ctx,rng){let improved=false;S.cands=[];
  for(let r=0;r<S.L.rounds;r++){if(round(S,ctx,rng))improved=true;else break}
  S.bars++;S.stale=improved?0:S.stale+1;
  if(S.bars>=S.min&&S.stale>=1)S.done=true;
  else if(S.bars>=S.max)polish(S,ctx,rng)}
function runAll(seed,want){const G=makeGenome(seed,want),r=rngFrom(seed*31+7),ctx={G,pat:{},pass:1,F:F0},out=[],out2=[];
  for(let i=0;i<LAYERS.length;i++){const S=newSearch(i,ctx,r);ctx.pat[S.L.id]=S.pat;while(!S.done){stepSearch(S,ctx,r);ctx.pat[S.L.id]=S.pat}out.push(S)}
  ctx.pass=2;for(const id of PASS2){const S=newSearch(IDS.indexOf(id),ctx,r);while(!S.done){stepSearch(S,ctx,r);ctx.pat[id]=S.pat}out2.push(S)}
  return{G,ctx,out,out2}}

// ---- Arrangement plans (makePlan) and bar rendering (renderBar) live in js/generator.js ----


// ---------- Lo-fi Family Styles ----------
const lo = {
  plan: "lofi", swing: [0.2, 0.3], ext: [4, 5], variety: [3, 4], kickX: [0, 0], clapX: [0, 1],
  hatN: [8, 12], ohN: [1, 1], percN: [2, 4], percSync: [3, 6], bassN: [3, 5], bassSync: [3, 6],
  root: [0.7, 0.95], chordN: [2, 3], chordSync: [5, 9], leadN: [2, 4], leadSync: [3, 6],
  padSeg: [1], arpN: [3, 5], arpPer: [4, 8], accent: ["on"]
};

[
  {
    fam: "Lo-fi", name: "Lo-fi chill", sig: "Warm electric piano, dusty drums and a slow, swung groove.",
    bpm: [74, 84], modes: ["Dorian", "major", "Mixolydian"],
    inst: { kick: ["Punch", "808"], clap: ["Snare", "Rim", "Snap"], hat: ["Tight", "Shaker"], ohat: ["Ride", "Sizzle"], perc: ["Shakers", "Woodblocks", "Bongos"], bass: ["Sub", "Pluck"], chords: ["Rhodes", "Piano"], pad: ["Warm", "Strings"], arp: ["Pluck", "Marimba"], lead: ["Pluck", "Bell", "Marimba"] }
  },
  {
    fam: "Lo-fi", name: "Lo-fi jazz", sig: "Rich ninth chords on piano, plucked bass and a loose, jazzy swing.",
    bpm: [82, 92], modes: ["Dorian", "Mixolydian"], ext: [5, 5],
    inst: { kick: ["Punch", "808"], clap: ["Rim", "Snare"], hat: ["Tight", "Shaker"], ohat: ["Ride"], perc: ["Woodblocks", "Shakers"], bass: ["Pluck", "Sub"], chords: ["Piano", "Rhodes"], pad: ["Strings", "Warm"], arp: ["Pizzicato", "Marimba"], lead: ["Marimba", "Pluck", "Whistle"] }
  },
  {
    fam: "Lo-fi", name: "Lo-fi night", sig: "Slow, dark and spacious: minor keys, soft bells and long pads.",
    bpm: [66, 76], modes: ["natural minor", "Dorian"],
    inst: { kick: ["808", "Punch"], clap: ["Snare", "Rim"], hat: ["Shaker", "Tight"], ohat: ["Sizzle", "Ride"], perc: ["Shakers"], bass: ["Sub"], chords: ["Rhodes"], pad: ["Warm", "Strings", "Drone"], arp: ["Pluck", "Marimba"], lead: ["Bell", "Whistle", "Pluck"] }
  }
].forEach(s => STYLES.push(Object.assign({}, DEF, lo, s)));



// ---------- Genre Family Metadata & Covers ----------
const FAMILY_META = {
  House: {
    icon: "house",
    cover: "assets/covers/house.jpg",
    tagline: "Groove, 909 beats & French touch",
    color: "#f59e0b"
  },
  Techno: {
    icon: "techno",
    cover: "assets/covers/techno.jpg",
    tagline: "Industrial, hypnotic & driving loops",
    color: "#22d3ee"
  },
  Trance: {
    icon: "trance",
    cover: "assets/covers/trance.jpg",
    tagline: "Euphoric supersaws & psychedelic gallop",
    color: "#818cf8"
  },
  "Lo-fi": {
    icon: "lofi",
    cover: "assets/covers/lofi.jpg",
    tagline: "Dusty vinyl, warm Rhodes & cozy study vibes",
    color: "#34d399"
  },
  Synthwave: {
    icon: "wave",
    cover: "assets/covers/synthwave.jpg",
    tagline: "Retro 80s analog synths, gated snares & neon arps",
    color: "#f43f5e"
  },
  Ambient: {
    icon: "wind",
    cover: "assets/covers/ambient.jpg",
    tagline: "Weightless drones, cosmic pads & meditative space",
    color: "#38bdf8"
  },
  Hard: {
    icon: "bolt",
    cover: "assets/covers/hard.jpg",
    tagline: "Distorted kicks, 150 BPM pressure & rave anthems",
    color: "#ef4444"
  }
};

