/*
 Put Ruby-Hop.webp next to Ruby-Hop.js. Add data-ruby-graph to the current plot wrapper.
 <script defer src="/assets/Ruby-Hop.js"></script>
 Optional script attributes: data-chart="#sales" data-bars=".column-fill" data-size="42"
 Custom HTML: put data-ruby-bar on each actual bar, not its label or column wrapper.
 For module-based Chart.js: window.RubyHop.chart(chartInstance) after creating the chart.
 For custom renderers: RubyHop.use(() => [{x:100,y:250}, ...]) in viewport CSS pixels.
 Call RubyHop.use(null) for automatic detection or RubyHop.stop() on teardown.
*/
(()=>{
'use strict';
const script=document.currentScript, cfg=script.dataset;
const url=new URL(cfg.webp||'Ruby-Hop.webp',script.src||document.baseURI).href;
const selector=cfg.chart||'[data-ruby-graph]';
const bars=cfg.bars||'[data-ruby-bar],.recharts-bar-rectangle path,.apexcharts-bar-area,.highcharts-column-series .highcharts-point,.chart-bar,.bar-fill,.dfr-bar,.bar';
const img=new Image(),canvas=document.createElement('canvas');
canvas.width=260;canvas.height=460;
const context=canvas.getContext('2d');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let node,reader,raf,dead=false,startTime,frames=[],index=0,direction=1,cycle=-1,lastX,previousCount=0;
window.RubyHop?.stop?.();
window.RubyJump?.stop?.();
function fromChart(c){
 if(!c?.canvas||!c.width||!c.height||c.options?.indexAxis==='y')return [];
 const i=cfg.dataset===undefined?c.data.datasets.findIndex((_,j)=>c.getDatasetMeta(j).type==='bar'&&c.isDatasetVisible(j)):+cfg.dataset;
 if(i<0||!c.isDatasetVisible(i))return [];
 const r=c.canvas.getBoundingClientRect();
 if(!r.width||!r.height)return [];
 return c.getDatasetMeta(i).data.filter(b=>!b.skip&&Number.isFinite(b.base)&&b.x>=0&&b.x<=c.width).map(b=>({x:r.left+b.x*r.width/c.width,y:r.top+Math.min(b.y,b.base)*r.height/c.height}));
}
function read(){
 if(reader)return reader()||[];
 const scope=[...document.querySelectorAll(selector)].find(e=>e.getBoundingClientRect().width>0);
 if(!scope&&(cfg.chart||document.querySelector(selector)))return [];
 const parent=scope||document;
 if(!cfg.bars){
  for(const c of parent.matches?.('canvas')?[parent]:parent.querySelectorAll('canvas')){
   const pts=fromChart(window.Chart?.getChart?.(c));
   if(pts.length)return pts;
  }
 }
 let els=Array.from(parent.querySelectorAll(bars));
 if(!cfg.bars&&els.some(e=>e.hasAttribute('data-ruby-bar')))els=els.filter(e=>e.hasAttribute('data-ruby-bar'));
 if(!els.length&&scope&&!cfg.bars){
  els=Array.from(scope.querySelectorAll('div,span,i,rect,path')).filter(e=>{
   const css=getComputedStyle(e);
   return [css.backgroundColor,css.fill,css.backgroundImage].some(v=>{
    const m=v?.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
    return m&&+m[1]>105&&+m[1]>1.6*m[2]&&+m[1]>1.4*m[3];
   });
  });
 }
 if(!scope&&els.length){
  const first=els[0].closest('svg')||els[0].parentElement.parentElement;
  els=els.filter(e=>first.contains(e));
 }
 return els.map(e=>e.getBoundingClientRect()).filter(r=>r.width>0).map(r=>({x:r.left+r.width/2,y:r.top}));
}
function tick(now){
 if(dead)return;
 raf=requestAnimationFrame(tick);
 if(reduced.matches||document.hidden){node.style.display='none';return}
 const pts=read().filter(p=>Number.isFinite(p.x)&&Number.isFinite(p.y)).sort((a,b)=>a.x-b.x||a.y-b.y).filter((p,i,a)=>!i||p.x-a[i-1].x>1);
 const n=pts.length;
 if(!n){node.style.display='none';previousCount=0;return}
 if(startTime===undefined)startTime=now;
 const clock=Math.max(0,now-startTime),step=Math.floor(clock/1200);
 if(n!==previousCount){
  index=lastX==null?0:pts.reduce((best,p,j)=>Math.abs(p.x-lastX)<Math.abs(pts[best].x-lastX)?j:best,0);
  previousCount=n;cycle=step;
 }
 if(step!==cycle){index=Math.max(0,Math.min(n-1,index+direction));cycle=step}
 if(index===0)direction=1;else if(index===n-1)direction=-1;
 const a=pts[index],b=pts[index+direction]||a;
 const size=+cfg.size||Math.max(18,Math.min(48,Math.abs(a.x-b.x)*.97||42));
 const frame=Math.floor(clock%1200/40);
 const u=Math.max(0,(frame/30*1060-395)/665);
 const dy=b.y-a.y,h=.61*size,rise=Math.sqrt(h+Math.max(0,-dy)),fall=Math.sqrt(h+Math.max(0,dy)),peak=rise/(rise+fall);
 const f=u<peak?.5*(u/peak)**2:1-.5*((1-u)/(1-peak))**2;
 const x=a.x+(b.x-a.x)*f;
 // Subtract the lift already drawn inside the transparent WebP.
 const y=a.y-rise*rise+((rise+fall)*u-rise)**2+4*h*u*(1-u);
 lastX=x;
 if(x<0||x>innerWidth||y<0||y>innerHeight+2*size){node.style.display='none';return}
 if(frames.length){context.clearRect(0,0,260,460);context.drawImage(frames[frame],0,0)}
 const scale=size/280;
 node.style.display='block';
 node.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+(direction*scale)+','+scale+') translate(-130px,-450px)';
}
function show(el){
 if(dead)return;
 node=el;node.setAttribute('aria-hidden','true');
 node.style.cssText='position:fixed;top:0;left:0;width:260px;height:460px;max-width:none;max-height:none;display:none;transform-origin:0 0;pointer-events:none;z-index:10;padding:0;border:0;margin:0';
 document.body.append(node);raf=requestAnimationFrame(tick);
}
async function boot(){
 if(dead)return;
 if(window.ImageDecoder&&context){
  let decoder;
  try{
   const response=await fetch(url);
   if(!response.ok)throw Error('WebP unavailable');
   decoder=new ImageDecoder({data:await response.arrayBuffer(),type:'image/webp',preferAnimation:true});
   for(let i=0;i<30;i++){
    const {image}=await decoder.decode({frameIndex:i});
    if(dead){image.close();return}
    frames.push(image);
   }
   show(canvas);return;
  }catch{frames.forEach(f=>f.close());frames=[]}
  finally{decoder?.close()}
 }
 img.onload=()=>show(img);img.alt='';img.src=url;
}
window.RubyHop={chart(c){reader=()=>fromChart(c)},use(fn){reader=fn},stop(){dead=true;cancelAnimationFrame(raf);node?.remove();frames.forEach(f=>f.close());frames=[]}};
if(document.body)boot();else document.addEventListener('DOMContentLoaded',boot,{once:true});
})();
