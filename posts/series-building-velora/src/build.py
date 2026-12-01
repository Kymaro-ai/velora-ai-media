import json, sys
env=json.load(open('env.json'))
HEAD='''<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="base.css"><link rel="stylesheet" href="film.css"></head><body>
<script src="person.js"></script><script src="person3.js"></script><script src="kit.js"></script><script src="film.js"></script>
<script>
const ENV=__ENV__; const {P,cp,rnd}=FILM;
'''
TAIL='</script></body></html>'
parts={}
parts[1]=r'''
const L=[["s1-1",3.2,"It's three in the morning. Again."],["s1-0",7.0,"Everyone's asleep. And the tests are red."],["s1-2",13.2,"What if nobody ever uses this?"],["s1-3",17.8,"What if I fail… and it never helps anyone?"],["s1-4",23.3,"Then I remembered why I started."]];
FILM.setup(ENV,L); window.DUR=30.5;
async function render(t){
  FILM.clear(); FILM.grain(t);
  FILM.title(t,0,2.6,"Part 1","3 a.m.");
  FILM.room(t,{glow:t>22.5?1+cl((t-22.5)/2):1});
  const z=1+cl((t-2.6)/8.4)*0.08+(t>17.2?cl((t-17.2)/5)*0.08:0); FILM.cam(z, -(z-1)*300, -(z-1)*200);
  let Q=cp(POSES.sit),mood=-0.2;
  if(t<17.2){const ty=Math.sin(t*22)*4;Q.hf=[118+ty,-300+Math.abs(ty)];Q.head=[Q.head[0]+4,Q.head[1]+4];}
  else if(t<22.5){const k=eo(cl((t-17.2)/.7));Q=poseMix(Q,POSES.sitDespair,k);mood=-0.7;}
  else{const k=eo(cl((t-22.5)/.9));Q=poseMix(cp(POSES.sitDespair),POSES.sit,k);Q.head=[Q.head[0]+k*10,Q.head[1]-k*6];mood=lerp(-.6,.35,k);}
  P.mood=mood;P.blink=(t%3.4)<.12;P.talk=FILM.talk(t)*.9;P.draw(Q,300,1580,1.55);
  $("clock").style.opacity=t>2.8&&t<7?cl((t-2.8)/.6)*cl((7-t)/.5):0;
  FILM.close(t,11.4,17.2,d=>"$ npm test"+(d>1.9?"\n<span class='warn'>running tests…</span>":"")+(d>2.6?"\n<span class='bad'>✗ 3 failed</span>":"")+(d>3.0?"\n<span class='bad'>✗ build failed</span>":""));
  FILM.sparks(t,22.8,25.8);
  FILM.fade(t>2.6&&t<3.1?1-(t-2.6)/.5:0);
  FILM.captions(t,t>27);
  if(t>27)FILM.end(t,27,"Part 2","Why.","Follow so you don't miss it.");
}'''
parts[2]=r'''
const L=[["s2-1",3.2,"I didn't start this to build another app."],["s2-2",6.4,"I started it for people who carry too much."],["s2-3",9.4,"A debt that keeps you awake. A habit you can't stop. A heaviness with no name."],["s2-4",16.6,"And the good things too. A business. A dream you haven't told anyone."],["s2-5",22.0,"I wanted something that carries some of it… with you."],["s2-6",26.0,"So I opened the laptop again."]];
FILM.setup(ENV,L); window.DUR=32.5;
const BX=$("boxes");
const BAD=[[9.8,"A DEBT"],[11.9,"A HABIT"],[14.2,"NO NAME"]], GOOD={2:[17.6,"A BUSINESS"],1:[19.6,"A DREAM"]};
function boxes(t,x0,y0,s,Q,lift){
  BX.innerHTML=""; if(t<9.6||t>25.6)return;
  const cx=x0+(Q.hf[0]+Q.hb[0])/2*s, top=y0+Math.min(Q.hf[1],Q.hb[1])*s;
  let y=top;
  BAD.forEach(([t0,label],i)=>{ if(t<t0)return;
    const g=GOOD[i], good=g&&t>=g[0], gk=good?cl((t-g[0])/.5):0;
    const k=back(cl((t-t0)/.45)), w=250-i*14, h=110;
    const ly=lift>0?-lift*(700+i*120):0, fade=lift>0?cl(1-lift*1.4):1;
    const by=y-h+(1-k)*-500+ly;
    const glow=good?"#2FE0CF":"#D8BB8A", fill=good?"rgba(47,224,207,.18)":"rgba(40,30,22,.92)";
    BX.insertAdjacentHTML("beforeend",`<g opacity="${fade}"><rect x="${cx-w/2}" y="${by}" width="${w}" height="${h}" rx="10" fill="${fill}" stroke="${glow}" stroke-width="${3+gk*3}"/><text x="${cx}" y="${by+h/2+12}" text-anchor="middle" font-family="Inter" font-weight="600" font-size="34" letter-spacing="3" fill="${good?"#bff7f0":"#F1DDB6"}" opacity="${good?gk:1}">${good?g[1]:label}</text></g>`);
    y-=h+8;
  });
}
async function render(t){
  FILM.clear(); FILM.grain(t);
  FILM.title(t,0,2.6,"Part 2","Why.");
  const inRoom=t>=25.6;
  FILM.room(t,{glow:inRoom?1.2:.5,laptop:1});
  $("chair").style.opacity=$("chairleg").style.opacity=inRoom?1:0;
  let Q,x=420,y=1580,s=1.6,mood=-.1,lift=0;
  if(!inRoom){
    Q=cp(POSES.stand);
    if(t>9.4){const k=eo(cl((t-9.4)/.6));Q=poseMix(Q,POSES.carry,k);mood=-.5;}
    const bend=t>9.4&&t<16.6?cl((t-9.6)/6)*0.5:0; if(bend>0){Q=poseMix(Q,POSES.slump,bend*.35);Q.hf=cp(POSES.carry).hf;Q.hb=cp(POSES.carry).hb;Q.ef=cp(POSES.carry).ef;Q.eb=cp(POSES.carry).eb;}
    if(t>16.6){mood=.4;}
    if(t>22.0){lift=cl((t-22.4)/2.2);const k=eo(cl((t-22.6)/1));Q=poseMix(Q,POSES.cheer,k*.6);mood=.7;}
    FILM.cam(1.04+cl(t/25)*0.06,-30,-60);
  } else { Q=cp(POSES.sit); x=300; const ty=Math.sin(t*22)*4; if(t>27)Q.hf=[118+ty,-300]; mood=.3; FILM.cam(1.02+cl((t-25.6)/6)*.05,0,-20); }
  P.mood=mood;P.blink=(t%3.2)<.12;P.talk=FILM.talk(t)*.9;P.draw(Q,x,y,s);
  boxes(t,x,y,s,Q,lift);
  if(lift>0)FILM.sparks(t,22.6,24.8,x+60,y-900,160);
  FILM.fade(t>2.6&&t<3.1?1-(t-2.6)/.5:(t>25.1&&t<26.1?1-Math.abs(t-25.6)/.5:0));
  FILM.captions(t,t>29);
  if(t>29)FILM.end(t,29,"Part 3","Deploy.","Follow so you don't miss it.");
}'''
parts[3]=r'''
const L=[["s3-1",3.0,"One more try."],["s3-2",5.6,"If this fails tonight… I stop."],["s3-3",11.2,"Green. All of them."],["s3-4",13.5,"Deploy."],["s3-5",16.2,"And then… she was alive."],["s3-v",19.6,"Hi. I'm VELORA. How can I help you today?"]];
FILM.setup(ENV,L); window.DUR=28.3;
const TESTS=["chat","memory","reminders","voice","payments","safety"];
let SRC=null,DST=null;const N=2200;
function sample(draw){const c=document.createElement("canvas");c.width=1080;c.height=1920;const x=c.getContext("2d");draw(x);const d=x.getImageData(0,0,1080,1920).data,p=[];for(let y=0;y<1920;y+=3)for(let X=0;X<1080;X+=3)if(d[(y*1080+X)*4+3]>128)p.push([X,y]);const o=[];for(let i=0;i<N;i++)o.push(p[Math.floor(rnd(i+.5)*p.length)]);return o;}
function burst(t,t0,t1){
  if(t<t0||t>t1)return; const g=FILM.fx;
  if(!SRC){SRC=sample(x=>{x.font='34px "DejaVu Sans Mono"';x.fillStyle="#fff";FILM.CODEFULL.split("\n").forEach((l,i)=>x.fillText(l,80,340+34+i*54));});
           DST=sample(x=>{x.font='200 230px "Inter Display"';x.textAlign="center";x.fillStyle="#fff";x.fillText("VELORA",540,1000);});}
  const out=cl((t1-t)/.6);
  for(let i=0;i<N;i++){const d=rnd(i)*.5,k=cl((t-t0-d)/1.4),e=k*k*(3-2*k),a=SRC[i],b=DST[i],sw=Math.sin(k*Math.PI)*(140+rnd(i+7)*200),an=rnd(i+3)*6.283+k*3;
    const x=lerp(a[0],b[0],e)+Math.cos(an)*sw,y=lerp(a[1],b[1],e)+Math.sin(an)*sw*.7;
    g.globalAlpha=out*(.55+.45*Math.sin(t*6+i));g.fillStyle=rnd(i+11)<.55?"#F1DDB6":"#7ff0e4";g.beginPath();g.arc(x,y,1.2+rnd(i+5)*2,0,6.283);g.fill();}
  g.globalAlpha=1;
}
async function render(t){
  FILM.clear(); FILM.grain(t);
  FILM.title(t,0,2.6,"Part 3","Deploy.");
  FILM.room(t,{glow:1});
  const Q=cp(POSES.sit);Q.hf=[118,-300];P.mood=-.3;P.blink=(t%3.3)<.12;P.talk=FILM.talk(t)*.9;P.draw(Q,300,1580,1.55);
  FILM.cam(1.06+cl((t-2.6)/3)*.04,-40,-40);
  FILM.close(t,4.6,15.1,d=>{let s="$ npm test";const run=d>.6;if(run)s+="\n<span class='warn'>running…</span>";
    if(d<4.2)return s; TESTS.forEach((n,i)=>{if(d>4.2+i*.33)s+="\n<span class='ok'>✓ "+n+"</span>";});
    if(d>6.4)s="$ npm test\n<span class='ok'>✓ all passed</span>";
    if(d>8.9)s+="\n\n$ git push origin main";if(d>9.6)s+="\n<span class='ok'>✓ VELORA is live</span>";return s;},.2);
  burst(t,15.0,18.9);
  await FILM.app(t,19.0,25.0,.5,.2);
  FILM.fade(t>2.6&&t<3.1?1-(t-2.6)/.5:0);
  FILM.captions(t,t>24.8);
  if(t>24.8)FILM.end(t,24.8,"Part 4","The first person.","Follow so you don't miss it.");
}'''
parts[4]=r'''
const L=[["s4-1",3.4,"Then the first message came."],["s4-2",6.6,"Someone asked her to remember something small."],["s4-3",10.2,"Something they always forgot."],["s4-4",15.0,"She remembered. And I knew it wasn't just code anymore."]];
FILM.setup(ENV,L); window.DUR=23.5;
async function render(t){
  FILM.clear(); FILM.grain(t);
  FILM.title(t,0,2.6,"Part 4","The first person.");
  const dawn=cl((t-14)/4);
  FILM.room(t,{dawn,rain:1-dawn,glow:1-dawn*.5});
  $("phone").setAttribute("opacity",t>3.0?(.6+.4*Math.sin(t*8)):0);
  let Q=cp(POSES.sit),mood=0;
  if(t>3.0&&t<5.8){Q.head=[Q.head[0]+18,Q.head[1]+14];mood=.2;}
  if(t>14.6){const k=eo(cl((t-14.6)/1));Q=poseMix(Q,POSES.think,0);Q.head=[Q.head[0]+6,Q.head[1]-k*8];mood=lerp(.2,.95,k);}
  P.mood=mood;P.blink=(t%3.1)<.12;P.talk=FILM.talk(t)*.9;P.draw(Q,300,1580,1.55);
  FILM.cam(1.05+cl((t-2.6)/18)*.08,-30,-50);
  await FILM.app(t,5.8,14.2,.82,.1);
  FILM.sparks(t,15.5,18.5,780,1050,120);
  FILM.fade(t>2.6&&t<3.1?1-(t-2.6)/.5:0);
  FILM.captions(t,t>20);
  if(t>20)FILM.end(t,20,"Part 5","Your turn.","Follow so you don't miss it.");
}'''
parts[5]=r'''
const L=[["s5-1",3.0,"Now it's your turn."],["s5-2",4.8,"Ten people get in this week."],["s5-3",7.4,"Comment VELORA."],["s5-4",9.2,"And follow… because this story isn't over."],["r09-b",13.6,"Less to carry. More to live."]];
FILM.setup(ENV,L); window.DUR=17.5;
document.body.insertAdjacentHTML("beforeend",`<div id="ten" style="position:absolute;left:0;right:0;top:330px;text-align:center;z-index:45;opacity:0;font:200 260px/1 'Inter Display';color:#F1DDB6;text-shadow:0 0 60px rgba(216,187,138,.4)">10<div style="font:400 40px Inter;letter-spacing:.3em;color:#F4EFE6;margin-top:10px">SPOTS THIS WEEK</div></div>
<div id="cm" style="position:absolute;left:90px;right:90px;top:1180px;z-index:45;opacity:0;display:flex;gap:22px;align-items:center;padding:26px 30px;border-radius:30px;background:rgba(11,38,36,.95);border:1px solid rgba(47,224,207,.35)"><i style="width:72px;height:72px;border-radius:50%;background:linear-gradient(135deg,#2FE0CF,#D8BB8A);flex:none"></i><div style="font:400 30px/1.3 Inter;color:#9fb3af">you · just now<b style="display:block;font:600 46px Inter;color:#F4EFE6;letter-spacing:.04em">VELORA</b></div></div>
<div id="fol" style="position:absolute;left:50%;top:1220px;transform:translateX(-50%);z-index:45;opacity:0;padding:30px 84px;border-radius:999px;font:600 50px Inter;background:linear-gradient(135deg,#F1DDB6,#C9A46B);color:#071C1B">Follow</div>
<div id="fin" style="position:absolute;inset:0;z-index:72;background:#000;opacity:0"><img src="logo-96.png" style="position:absolute;left:480px;top:560px;width:120px;height:120px;border-radius:28px"><div style="position:absolute;left:0;right:0;top:740px;text-align:center;font:200 104px/1.05 'Inter Display';letter-spacing:-.04em;color:#F4EFE6">Less to carry.<br><span style="color:#F1DDB6">More to live.</span></div><div style="position:absolute;left:0;right:0;top:1060px;text-align:center;font:400 40px Inter;color:#cfe0dc">Comment <b style="color:#2FE0CF">VELORA</b> · 10 spots this week</div></div>`);
async function render(t){
  FILM.clear(); FILM.grain(t);
  FILM.title(t,0,2.6,"Part 5","Your turn.");
  FILM.room(t,{dawn:1,rain:0,glow:.4});
  $("chair").style.opacity=$("chairleg").style.opacity=0;
  let Q=cp(POSES.stand),mood=.8;const bob=Math.sin(t*2)*4;Q.head[0]+=bob;
  if(t>9.2){const wv=Math.sin(t*9)*16,k=eo(cl((t-9.2)/.4));Q.ef=[lerp(44,90,k),lerp(-300,-380,k)];Q.hf=[lerp(50,120+wv,k),lerp(-220,-470,k)];}
  P.mood=mood;P.blink=(t%3)<.12;P.talk=FILM.talk(t)*.9;P.draw(Q,540,1580,1.7);
  FILM.cam(1.02+cl((t-2.6)/10)*.06,0,-40);
  const ten=$("ten");ten.style.opacity=t>4.8&&t<7.4?cl((t-4.8)/.3)*cl((7.4-t)/.3):0;ten.style.transform="scale("+(0.9+back(cl((t-4.8)/.5))*.1)+")";
  const cm=$("cm");cm.style.opacity=t>7.5&&t<9.2?cl((t-7.5)/.25)*cl((9.2-t)/.25):0;cm.style.transform="translateY("+(1-back(cl((t-7.5)/.4)))*80+"px)";
  const f=$("fol");f.style.opacity=t>9.6&&t<13.2?cl((t-9.6)/.25)*cl((13.2-t)/.3):0;const tap=t>11;f.textContent=tap?"Following ✓":"Follow";f.style.background=tap?"rgba(11,38,36,.95)":"linear-gradient(135deg,#F1DDB6,#C9A46B)";f.style.color=tap?"#F4EFE6":"#071C1B";f.style.transform="translateX(-50%) scale("+(t>10.85&&t<11.15?.92:1)+")";
  FILM.fade(t>2.6&&t<3.1?1-(t-2.6)/.5:0);
  FILM.captions(t,false);
  $("fin").style.opacity=cl((t-13.2)/.5);
}'''
which=[int(a) for a in sys.argv[1:]] or [1,2,3,4,5]
for n in which:
    open(f'part{n}.html','w').write(HEAD.replace('__ENV__',json.dumps(env))+parts[n]+TAIL)
print('built',which)
