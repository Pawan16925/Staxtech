/* StaxTech Winter 2027 — central config + effects.
   Seasonal off-switch: window.STX_WINTER=false (before this script)
   or CSS :root{--stx-winter:0}. */
(function(){
"use strict";
var cfg=window.STX_WINTER_CONFIG=Object.assign({winter:true,snow:true,tilt:true,magnetic:true},window.STX_WINTER_CONFIG||{});
if(window.STX_WINTER===false)cfg.winter=false;
var cssFlag=getComputedStyle(document.documentElement).getPropertyValue("--stx-winter").trim();
if(cssFlag==="0")cfg.winter=false;
var reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
var fine=matchMedia("(hover:hover) and (pointer:fine)").matches;
/* Active nav by URL */
var here=location.pathname.replace(/\/index\.html$/,"/").replace(/\/$/,"")||"/";
document.querySelectorAll("header nav a, .nav-links a").forEach(function(a){
  try{var p=new URL(a.href).pathname.replace(/\/index\.html$/,"/").replace(/\/$/,"")||"/";
  if(p===here&&!a.hash){a.classList.add("active");a.setAttribute("aria-current","page");}}catch(e){}
});

/* Hamburger fix: icon-font ki jagah CSS 3 lines, tap par X */
document.querySelectorAll(".menu-toggle,#mobile-menu-btn,.stx-menu-btn").forEach(function(btn){
  if(!btn.querySelector(".bar")){
    btn.innerHTML='<span class="bar"></span><span class="bar"></span><span class="bar"></span>';
  }
  btn.addEventListener("click",function(){
    setTimeout(function(){
      var nav=document.getElementById("nav-links")||document.getElementById("mobile-menu");
      var open=nav?(nav.classList.contains("active")||!nav.classList.contains("hidden")):btn.classList.contains("open");
      btn.classList.toggle("open",open);
      btn.setAttribute("aria-expanded",String(open));
    },0);
  });
});
/* Scroll reveal */
if(!reduced&&"IntersectionObserver" in window){
  var els=document.querySelectorAll(".product-card,.testimonial-card,.service-card,.tool-card,.section h2,.section-lead");
  var io=new IntersectionObserver(function(es){es.forEach(function(e,i){
    if(e.isIntersecting){e.target.style.transitionDelay=(Math.min(i,5)*60)+"ms";
      e.target.classList.add("stx-in");io.unobserve(e.target);}});},{threshold:.12});
  els.forEach(function(el){el.classList.add("stx-reveal");io.observe(el);});
  setTimeout(function(){els.forEach(function(el){el.classList.add("stx-in");});},3500);
}
/* 3D tilt + magnetic buttons (desktop, motion-safe) */
if(cfg.winter&&cfg.tilt&&fine&&!reduced){
  document.querySelectorAll(".product-card,.testimonial-card,.service-card,.tool-card").forEach(function(card){
    card.addEventListener("pointermove",function(e){
      var r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
      card.style.transform="perspective(900px) rotateY("+(x*7)+"deg) rotateX("+(-y*7)+"deg) translateY(-4px)";});
    card.addEventListener("pointerleave",function(){card.style.transform="";});
  });
}
if(cfg.winter&&cfg.magnetic&&fine&&!reduced){
  document.querySelectorAll(".btn-primary").forEach(function(b){
    b.addEventListener("pointermove",function(e){var r=b.getBoundingClientRect();
      b.style.transform="translate("+((e.clientX-r.left-r.width/2)*.12)+"px,"+((e.clientY-r.top-r.height/2)*.22)+"px)";});
    b.addEventListener("pointerleave",function(){b.style.transform="";});
  });
}
/* Subtle snowfall canvas — pauses offscreen/hidden, light on mobile */
if(!cfg.winter||!cfg.snow||reduced)return;
var mobile=innerWidth<768,low=(navigator.hardwareConcurrency||4)<=2;
var N=mobile?36:(low?50:90);
var cv=document.createElement("canvas");cv.id="stx-snow";cv.setAttribute("aria-hidden","true");
document.body.appendChild(cv);
var ctx=cv.getContext("2d"),W,H,flakes=[],run=true;
function size(){W=cv.width=innerWidth;H=cv.height=innerHeight;}
size();addEventListener("resize",size,{passive:true});
for(var i=0;i<N;i++)flakes.push({x:Math.random(),y:Math.random(),r:.8+Math.random()*2.1,
  s:.25+Math.random()*.7,ph:Math.random()*6.28});
var last=0;
function frame(t){
  if(!run)return;
  if(t-last>33){last=t;ctx.clearRect(0,0,W,H);ctx.fillStyle="rgba(230,244,255,.75)";
    flakes.forEach(function(f){f.y+=f.s/H*2.2;f.ph+=.008;
      if(f.y>1.02){f.y=-.02;f.x=Math.random();}
      ctx.beginPath();ctx.arc((f.x+Math.sin(f.ph)*.006)*W,f.y*H,f.r,0,6.283);ctx.fill();});}
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
document.addEventListener("visibilitychange",function(){
  run=!document.hidden;if(run)requestAnimationFrame(frame);});
})();
