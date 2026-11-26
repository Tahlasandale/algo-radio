/**
 * Algo Radio - Styles & Genome Definitions
 */
const DEF={plan:'house',swing:[0,.05],modes:['natural minor'],ext:[3,4],variety:[2,3],kickX:[0,1],clapX:[0,1],hatN:[6,10],ohN:[2,4],percN:[3,6],percSync:[3,7],bassN:[5,8],bassSync:[5,9],chordN:[2,4],chordSync:[4,8],leadN:[4,8],leadSync:[3,7],padSeg:[1],arpN:[6,10],arpPer:[3,4,8],accent:['off']};
const STYLES=[
{fam:'House',name:'Deep house',sig:'Electric piano chords, a sub bass and congas.',bpm:[120,124],swing:[.08,.16],modes:['Dorian','natural minor'],ext:[4,5],variety:[2,4],kickX:[0,0],percN:[3,5],percSync:[3,6],bassN:[4,6],bassSync:[5,8],leadN:[4,7],padSeg:[1,2],arpN:[4,8],
 inst:{kick:['House','808'],clap:['Clap 909','Snap','Rim'],hat:['909','Shaker'],ohat:['909','Sizzle'],perc:['Congas','Bongos','Shakers'],bass:['Sub','Organ','FM'],chords:['Rhodes','Organ','Dub'],pad:['Warm','Choir','Glass'],arp:['Marimba','Bell','Pluck'],lead:['Pluck','Marimba','Whistle','Vox']}},
{fam:'House',name:'Classic house',sig:'Piano stabs, an organ bass and 909 drums, in a major key.',bpm:[122,126],swing:[.1,.18],modes:['major','Mixolydian','Dorian'],variety:[2,4],chordN:[3,5],chordSync:[5,9],leadN:[3,6],leadSync:[4,8],arpN:[4,8],
 inst:{kick:['909','House'],clap:['Clap 909','Clap 808'],hat:['909','808','Tambourine'],ohat:['909','808'],perc:['808 kit','Congas','Shakers'],bass:['Organ','FM','Sub'],chords:['Piano','Organ'],pad:['Strings','Choir'],arp:['Pluck','Bell'],lead:['Vox','Whistle','Square']}},
{fam:'House',name:'Tech house',sig:'Busy percussion, a bouncing bass and short stabs.',bpm:[124,128],swing:[.05,.12],modes:['natural minor','Dorian','Phrygian'],variety:[1,2],clapX:[0,2],hatN:[8,12],percN:[5,7],percSync:[4,8],bassN:[6,9],chordN:[2,3],leadN:[3,6],leadSync:[4,8],accent:['off','on'],
 inst:{kick:['Punch','909'],clap:['Clap 909','Snare'],hat:['909','Tight'],ohat:['909'],perc:['Bongos','Toms','Clicks','Shakers'],bass:['FM','Square','Sub'],chords:['Stab','Dub'],pad:['Drone','Warm'],arp:['Blip','Acid'],lead:['Acid','Pluck','Square']}},
{fam:'House',name:'Acid house',sig:'A squelchy 308 bassline that sweeps and twists.',bpm:[122,128],swing:[.06,.14],modes:['natural minor','Phrygian'],ext:[3,3],variety:[1,2],percN:[4,6],bassModes:[[6,9,'off'],[9,12,'roll']],riff:true,leadStep:.6,arpN:[4,8],
 inst:{kick:['909','808'],clap:['Clap 909','Snare'],hat:['909','808'],ohat:['909','808'],perc:['808 kit','Zaps'],bass:['Acid'],chords:['Dub','Stab'],pad:['Strings','Drone'],arp:['Acid','Pluck'],lead:['Acid','Square']}},
{fam:'Techno',name:'Dub techno',sig:'Slow, misty, with reverberating chord echoes.',plan:'techno',bpm:[116,122],swing:[0,.04],modes:['natural minor','Dorian'],ext:[4,5],variety:[1,2],kickX:[0,0],clapX:[0,0],hatN:[4,8],ohN:[1,3],percN:[3,5],percSync:[2,5],bassN:[3,5],bassSync:[3,6],chordN:[1,3],chordSync:[4,8],leadN:[2,4],leadSync:[2,5],lateLead:true,padSeg:[1],arpN:[0,4],
 inst:{kick:['808','Rumble'],clap:['Rim','Snare'],hat:['Shaker','808'],ohat:['Sizzle','808'],perc:['Shakers','Clicks','808 kit'],bass:['Sub','Reese'],chords:['Dub'],pad:['Noise','Drone','Warm'],arp:['Pluck','Glass'],lead:['Pluck','Whistle']}},
{fam:'Techno',name:'Peak time',sig:'Fast, driving and stripped down to kick, bass and saw stabs.',plan:'techno',bpm:[130,135],swing:[0,0],modes:['natural minor','Phrygian'],ext:[3,3],variety:[1,2],kickX:[0,0],clapX:[0,1],hatN:[8,12],ohN:[3,4],percN:[4,7],percSync:[3,7],bassN:[7,10],bassSync:[6,10],chordN:[2,4],leadN:[4,8],leadSync:[2,6],accent:['off','on'],
 inst:{kick:['Hard','Punch'],clap:['Clap 909','Snare'],hat:['909','Tight'],ohat:['909'],perc:['Toms','Clicks','Zaps'],bass:['Saw','Square','Acid'],chords:['Stab','Supersaw'],pad:['Drone','Strings'],arp:['Acid','Blip'],lead:['Saw','Square','Acid']}},
{fam:'Techno',name:'Dark minimal',sig:'A low rumble, clicking percussion and long hypnotic loops.',plan:'techno',bpm:[124,129],swing:[0,.03],modes:['Phrygian','natural minor'],ext:[3,3],variety:[1,1],kickX:[0,0],clapX:[0,0],hatN:[6,10],ohN:[1,2],percN:[5,8],percSync:[4,8],bassN:[4,7],bassSync:[3,6],chordN:[1,2],leadN:[2,5],leadSync:[3,6],lateLead:true,arpN:[0,4],
 inst:{kick:['Rumble','808'],clap:['Rim','Snap'],hat:['Tight','808'],ohat:['808'],perc:['Clicks','Woodblocks','808 kit'],bass:['Sub','Sine'],chords:['Stab'],pad:['Drone','Noise'],arp:['Blip','Pluck'],lead:['Pluck','Square']}},
{fam:'Trance',name:'Uplifting',sig:'Euphoric supersaw chords, a driving off-beat bass and big breakdowns.',plan:'trance',bpm:[136,140],swing:[0,0],modes:['natural minor','major'],ext:[4,5],variety:[3,4],kickX:[0,0],clapX:[0,0],hatN:[8,12],ohN:[4,4],percN:[2,4],percSync:[2,5],bassModes:[[8,8,'off'],[12,11,'roll']],root:[.65,.85],chordN:[3,5],chordSync:[4,8],leadN:[6,10],leadSync:[4,8],padSeg:[2,4],arpN:[8,14],arpPer:[3,4],
 inst:{kick:['Trance'],clap:['Clap 909','Layered'],hat:['909','Tight'],ohat:['909','Ride'],perc:['808 kit','Toms'],bass:['Saw','Reese'],chords:['Supersaw','Piano'],pad:['Strings','Choir'],arp:['Pluck','Bell'],lead:['Supersaw','Saw']}},
{fam:'Trance',name:'Psytrance',sig:'Very fast, with a galloping one-note bass and squelchy leads.',plan:'trance',bpm:[140,146],swing:[0,0],modes:['Phrygian','harmonic minor'],ext:[3,3],variety:[1,1],kickX:[0,0],clapX:[0,0],ohN:[4,4],bassModes:[[12,10.5,'roll']],root:[.95,1],chordN:[1,2],leadN:[10,16],leadSync:[0,4],riff:true,leadStep:.9,arpN:[8,14],arpPer:[3,4],
 inst:{kick:['Psy'],clap:['Snare','Clap 909'],hat:['Tight','909'],ohat:['909'],perc:['Zaps','Tabla','Toms'],bass:['Psy'],chords:['Stab'],pad:['Drone','Noise'],arp:['Acid','Blip','Glass'],lead:['Acid','Square']}}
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
const binN=p=>{const out=[];for(let i=0;i<16;i++){const q=p.slice();q[i]=q[i]?0:1;out.push(q);if(p[i])for(let j=0;j<16;j++)if(!p[j]){const m=p.slice();m[i]=0;m[j]=1;out.push(m)}}return out};
const lvlN=p=>{const out=[];for(let i=0;i<16;i++){for(let v=0;v<4;v++)if(v!==p[i]){const q=p.slice();q[i]=v;out.push(q)}if(p[i])for(const d of[1,15]){const j=(i+d)%16;if(!p[j]){const m=p.slice();m[j]=p[i];m[i]=0;out.push(m)}}}return out};
const idxN=(p,top)=>{const out=[];for(let i=0;i<16;i++){for(let v=-1;v<=top;v++)if(v!==p[i]){const q=p.slice();q[i]=v;out.push(q)}if(p[i]>=0)for(let j=0;j<16;j++)if(p[j]<0){const m=p.slice();m[j]=p[i];m[i]=-1;out.push(m)}}return out};
function arpSeeds(G){const k=G.arpPer,d=G.arpDir,out=[];
  [1,2,3].forEach(step=>{for(let sh=0;sh<4;sh++){const p=Array(16).fill(-1);let v=0;
    for(let i=0;i<16;i++){if(i%2===0||k===8){if(i>=sh){p[i]=v;if(d==='up')v=(v+step)%12;else if(d==='down')v=(v-step+12)%12;else if(d==='updown')v=Math.abs(6-((i*step)%12));else v=step*(i%3)}}}out.push(p)}});
  return out}
const PADSEEDS=[[1,1,1,1,1,1,1,1,1,1,1,1,1,1,0,0],[1,1,1,1,1,1,1,0,1,1,1,1,1,1,0,0],[1,1,0,0,1,1,0,0,1,1,0,0,1,1,0,0],[1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0]];

function velAt(id,p,s,G){const i=s%16;switch(id){
  case 'kick':return p[i]?1:0;case 'clap':return LV[p[i]]||0;case 'hat':return LV[p[i]]||0;case 'ohat':return p[i]?1:0;
  case 'perc':return p[i]?1:0;case 'bass':return p[i]>=0?1:0;case 'chords':return p.hit[i]?1:0;case 'pad':return p[i]?1:0;
  case 'arp':return p[i]>=0?1:0;case 'lead':return p[s]>=0?1:0}return 0}
function clash(id,p,c){const F=c.F,me=F[id];let tot=0;for(const x of me)tot+=x;if(!tot)return 0;const n=id==='lead'?32:16;let cov=0,w=0;
  for(let s=0;s<n;s++){const v=velAt(id,p,s,c.G);if(!v)continue;let occ=0;
    for(const other of IDS){if(other===id)continue;const vo=c.pat[other]?velAt(other,c.pat[other],s,c.G):0;if(vo)for(let b=0;b<6;b++)occ+=me[b]*F[other][b]*vo}cov+=occ*W[s%16];w+=W[s%16]}
  return w?c01(cov/w):0}
function crowdShare(id,p,c){const n=id==='lead'?32:16;let hits=0,bad=0;
  for(let s=0;s<n;s++){const v=velAt(id,p,s,c.G);if(!v)continue;hits++;let m=0;
    for(const o of IDS)if(o!==id&&c.pat[o]&&velAt(o,c.pat[o],s,c.G))m++;if(m>=c.G.crowd)bad++}
  return hits?bad/hits:0}
const SYNC_WHY='Rhythm is a game of push and pull. Notes on weak sixteenths pull against the beat; notes on strong beats ground it.';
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
  {n:'Room on two and four',w:2,src:'butler',why:'Beat 2 and beat 4 belong to the clap. A kick here can clash.',f:p=>1-(has(p,4)+has(p,12))/2}],
 rules2:[MIX]},
{id:'clap',name:'Clap',long:'clap and snare',K:6,rounds:2,minBars:2,maxBars:4,
 init:r=>randLvl(r,ri(r,2,5)),mutate:(p,r)=>flipL(p,r),neigh:p=>lvlN(p),
 rules:[
  {n:'Hits the backbeat',w:4,src:'butler',why:'The clap on beats 2 and 4 gives the groove its forward momentum.',f:p=>(has(p,4)+has(p,12))/2},
  {n:'Quiet ghost notes',w:2,why:G=>'This run allows '+plural(G.clapX,'ghost clap')+' around the main hits to add swing.',f:(p,c)=>near(cnt(p)-(has(p,4)+has(p,12)),c.G.clapX,2)},
  {n:'Backbeat is loud',w:2,why:'The main hits on 2 and 4 should be louder than any ghost notes.',f:p=>((p[4]===3?1:p[4]?0.5:0)+(p[12]===3?1:p[12]?0.5:0))/2}],
 rules2:[MIX,CROWD]},
{id:'hat',name:'Hi-hat',long:'closed hi-hat',K:8,rounds:3,minBars:3,maxBars:6,
 init:r=>randLvl(r,ri(r,6,12)),mutate:(p,r)=>flipL(p,r),neigh:p=>lvlN(p),
 rules:[
  {n:'Keeps time',w:3,src:'butler',why:G=>'This run wants about '+plural(G.hatN,'hat hit')+' per bar to keep the motor running.',f:(p,c)=>near(cnt(p),c.G.hatN,4)},
  {n:'Even spacing',w:2.5,src:'toussaint',why:'Rhythms that spread hits evenly across the bar feel steady and danceable.',f:p=>evenness(bin(p))},
  {n:'Accent on the beat',w:2,why:G=>G.hatAccent==='off'?'This run accents off-beats for swing.':'This run accents on-beats for drive.',f:(p,c)=>{let acc=0,tot=0;for(let i=0;i<16;i++){if(p[i]===3){tot++;if(c.G.hatAccent==='off'?i%4===2:i%4===0)acc++}}return tot?acc/tot:.5}}],
 rules2:[MIX,CROWD]},
{id:'ohat',name:'Open hat',long:'open hi-hat',K:6,rounds:2,minBars:2,maxBars:4,
 init:r=>randBin(r,ri(r,2,4)),mutate:(p,r)=>flip(p,r),neigh:p=>binN(p),
 rules:[
  {n:'Off the beat',w:4,src:'butler',why:'The open hat sings on the off-beat, lifting the groove between the kicks.',f:p=>(has(p,2)+has(p,6)+has(p,10)+has(p,14))/4},
  {n:'Few hits',w:2.5,why:G=>'This run wants '+plural(G.ohN,'open hat')+' per bar. Open hats ring out, so fewer is more.',f:(p,c)=>near(cnt(p),c.G.ohN,2)},
  {n:'Not with the kick',w:2,src:'butler',why:'Kick and open hat fight for space. The hat breathes where the kick rests.',f:(p,c)=>{let cl=0;for(let i=0;i<16;i++)if(p[i]&&c.pat.kick[i])cl++;return 1-cl/4}}],
 rules2:[MIX]},
{id:'perc',name:'Percussion',long:'percussion (congas, bongo, toms)',K:8,rounds:2,minBars:3,maxBars:6,
 init:r=>randBin(r,ri(r,3,8)).map(x=>x?ri(r,1,3):0),mutate:(p,r)=>flipL(p,r),neigh:p=>lvlN(p),
 rules:[
  {n:'Syncopated',w:3,src:'witek',why:SYNC_WHY,f:(p,c)=>{const b=bin(p);return cnt(b)?near(sync(b),c.G.percSync,5):0}},
  {n:'One main drum',w:2,why:G=>'Most hits play drum #'+G.percMain+'. A lead drum keeps the pattern memorable.',f:(p,c)=>{const n=cnt(p);return n?near(p.filter(x=>x===c.G.percMain).length/n,c.G.percShare,.3):0}},
  {n:'Conversational',w:2,src:'toussaint',why:'Percussion answers itself across the bar. It sounds best when not clustered in one spot.',f:p=>evenness(bin(p))},
  {n:'Right density',w:2,why:G=>'This run wants about '+plural(G.percN,'hit')+' per bar.',f:(p,c)=>near(cnt(p),c.G.percN,3)}],
 rules2:[MIX,CROWD]},
{id:'bass',name:'Bass',long:'bassline',K:8,rounds:3,minBars:3,maxBars:7,
 init:r=>randBin(r,ri(r,4,9)).map(x=>x?pick(r,[0,0,0,1,2,3]):-1),
 mutate:(p,r)=>{const q=p.slice(),m=r();if(m<.45){const i=ri(r,0,15);q[i]=q[i]>=0?-1:pick(r,[0,0,1,2])}else{const on=[];for(let i=0;i<16;i++)if(q[i]>=0)on.push(i);if(on.length)q[pick(r,on)]=pick(r,[0,1,2,3])}return q},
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
  {n:'Mostly sounding',w:2,why:G=>'The pad sounds for about '+Math.round((G.padSeg>=4?.5:G.padCover)*100)+'% of the bar. The rest is a breath before the next chord.',f:(p,c)=>near(cnt(p)/16,c.G.padSeg>=4?.5:c.G.padCover,.3)}],
 rules2:[MIX]},
{id:'arp',name:'Arpeggio',long:'arpeggio',K:8,rounds:3,minBars:3,maxBars:6,
 init:(r,c)=>pick(r,arpSeeds(c.G)),
 mutate:(p,r)=>{const q=p.slice(),m=r();if(m<.5){const i=ri(r,0,15);q[i]=q[i]>=0?-1:ri(r,0,7)}else{for(let i=0;i<16;i++)if(q[i]>=0&&r()<.3)q[i]=(q[i]+pick(r,[1,2,7]))%8}return q},
 neigh:p=>idxN(p,7),
 rules:[
  {n:'Right density',w:2,why:G=>'This run wants about '+plural(G.arpN,'note')+' per bar.',f:(p,c)=>near(cnt(bin(p)),c.G.arpN,3)},
  {n:'Flows smoothly',w:2.5,src:'huron',why:'Arpeggio lines sound best when the melody flows in one direction and changes only now and then.',f:p=>{const v=p.filter(x=>x>=0);if(v.length<3)return 0;let runs=0;for(let i=0;i<v.length-1;i++)if((v[i+1]>v[i])===(v[i]>(v[i-1]||0)))runs++;return runs/v.length}}],
 rules2:[MIX,CROWD,ROOM]},
{id:'lead',name:'Lead',long:'lead melody',K:10,rounds:4,minBars:4,maxBars:8,
 init:r=>{const p=Array(32).fill(-1),n=ri(r,6,16);for(let k=0;k<n;k++)p[ri(r,0,31)]=ri(r,0,9);return p},
 mutate:(p,r)=>{const q=p.slice(),m=r();if(m<.5){const i=ri(r,0,31);q[i]=q[i]>=0?-1:ri(r,0,9)}else{const on=[];for(let i=0;i<32;i++)if(q[i]>=0)on.push(i);if(on.length)q[pick(r,on)]=ri(r,0,9)}return q},
 neigh:p=>idxN(p,9),
 rules:[
  {n:'Fits the chords',w:3,src:'krumhansl',why:'Lead notes match notes from the current chord. Clashing notes (minor seconds against the chord) are avoided because they sound rough.',f:(p,c)=>{const pr=c.pat.chords?c.pat.chords.roots:[0,0,0,0],G=c.G;let s=0,w=0;for(let b=0;b<4;b++){const pcs=chordDegs(pr[b],G).map(d=>((semi(d,G)%12)+12)%12),o=(b%2)*16;for(let i=0;i<16;i++){const v=p[o+i];if(v<0)continue;const n=G.scale[v%7];let fit=.6;if(pcs.includes(n))fit=1;else if(pcs.some(x=>(n-x+12)%12===1))fit=.1;s+=fit*W[i];w+=W[i]}}return w?s/w:0}},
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
  'House': {
    icon: '🪩',
    cover: 'assets/covers/house.jpg',
    tagline: 'Groove, 909 beats & French touch',
    color: '#f59e0b'
  },
  'Techno': {
    icon: '⚡',
    cover: 'assets/covers/techno.jpg',
    tagline: 'Industrial, hypnotic & driving loops',
    color: '#06b6d4'
  },
  'Trance': {
    icon: '🌀',
    cover: 'assets/covers/trance.jpg',
    tagline: 'Euphoric supersaws & psychedelic gallop',
    color: '#a855f7'
  },
  'Lo-fi': {
    icon: '☕',
    cover: 'assets/covers/lofi.jpg',
    tagline: 'Dusty vinyl, warm Rhodes & cozy study vibes',
    color: '#ec4899'
  }
};

