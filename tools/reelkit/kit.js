const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)), ease=k=>k*k*(3-2*k), eo=k=>1-Math.pow(1-k,3), ei=k=>k*k*k, lerp=(a,b,k)=>a+(b-a)*k;
const back=k=>{const c=1.7;return 1+(c+1)*Math.pow(k-1,3)+c*Math.pow(k-1,2);};
const win=(t,a,b,f=.25)=>cl(Math.min((t-a)/f,(b-t)/f));
const $=id=>document.getElementById(id);
function slam(el,t,at,from=1.6,out=1e9){const k=cl((t-at)/.2);el.style.opacity=t<at||t>out?0:1;el.style.transform="scale("+(from-(from-1)*eo(k))+")";el.style.filter="blur("+(1-k)*10+"px)";}
function pop(el,t,at,out=1e9,dy=30){const k=cl((t-at)/.3), o=cl((out-t)/.2);el.style.opacity=Math.min(cl((t-at)/.15),o);el.style.transform="translateY("+(1-back(k))*dy+"px) scale("+(0.92+0.08*back(k))+")";}
async function seek(v,t){t=Math.max(0,Math.min(v.duration-0.05,t)); if(Math.abs(v.currentTime-t)<0.004) return; await new Promise(r=>{v.addEventListener('seeked',r,{once:true}); v.currentTime=t;});}
window.ready=async()=>{for(const v of document.querySelectorAll('video')){v.muted=true; if(v.readyState<2) await new Promise(r=>v.addEventListener('loadeddata',r,{once:true}));} await document.fonts.ready;};
