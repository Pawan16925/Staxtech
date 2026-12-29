/* StaxTech hero 3D — Three.js lazy-loaded after idle; CSS aurora is the
   fallback if WebGL/CDN fails. Pauses off-viewport. */
(function(){
"use strict";
if(window.STX_WINTER===false)return;
if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
var host=document.getElementById("stx-hero3d");if(!host)return;
function start(){
  var s=document.createElement("script");
  s.src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js";
  s.async=true;s.onload=init;s.onerror=function(){host.remove();};
  document.head.appendChild(s);
}
if("requestIdleCallback" in window)requestIdleCallback(start,{timeout:2500});
else addEventListener("load",function(){setTimeout(start,600);});
function init(){
  try{
  var mobile=innerWidth<768;
  var renderer=new THREE.WebGLRenderer({alpha:true,antialias:!mobile});
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,mobile?1.5:2));
  host.appendChild(renderer.domElement);
  var scene=new THREE.Scene();
  var cam=new THREE.PerspectiveCamera(55,1,.1,100);cam.position.z=14;
  var group=new THREE.Group();scene.add(group);
  /* crystalline shards */
  var shardMat=new THREE.MeshPhysicalMaterial({color:0x9fd4ff,metalness:.1,roughness:.15,
    transparent:true,opacity:.5,flatShading:true});
  var shards=[],count=mobile?7:14;
  for(var i=0;i<count;i++){
    var m=new THREE.Mesh(new THREE.IcosahedronGeometry(.35+Math.random()*.85,0),shardMat);
    m.position.set((Math.random()-.5)*17,(Math.random()-.5)*8,(Math.random()-.5)*5);
    m.userData={rx:(Math.random()-.5)*.008,ry:(Math.random()-.5)*.01,ph:Math.random()*6.28};
    group.add(m);shards.push(m);
  }
  /* glowing network lines */
  var pts=shards.map(function(m){return m.position;}),lp=[];
  pts.forEach(function(a,i){pts.forEach(function(b,j){
    if(j>i&&a.distanceTo(b)<7.5){lp.push(a.x,a.y,a.z,b.x,b.y,b.z);}});});
  var lg=new THREE.BufferGeometry();
  lg.setAttribute("position",new THREE.Float32BufferAttribute(lp,3));
  group.add(new THREE.LineSegments(lg,new THREE.LineBasicMaterial(
    {color:0x38e1ff,transparent:true,opacity:.28})));
  /* snow points */
  var n=mobile?220:520,sp=new Float32Array(n*3);
  for(var k=0;k<n;k++){sp[k*3]=(Math.random()-.5)*22;sp[k*3+1]=(Math.random()-.5)*12;sp[k*3+2]=(Math.random()-.5)*6;}
  var sg=new THREE.BufferGeometry();
  sg.setAttribute("position",new THREE.BufferAttribute(sp,3));
  var snow=new THREE.Points(sg,new THREE.PointsMaterial({color:0xe6f4ff,size:.07,transparent:true,opacity:.85}));
  scene.add(snow);
  scene.add(new THREE.AmbientLight(0x88bbff,.9));
  var key=new THREE.PointLight(0x38e1ff,1.6,40);key.position.set(6,5,8);scene.add(key);
  var mx=0,my=0;
  if(matchMedia("(hover:hover) and (pointer:fine)").matches)
    addEventListener("pointermove",function(e){
      mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5;},{passive:true});
  function resize(){var w=host.clientWidth||innerWidth,h=host.clientHeight||600;
    renderer.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix();}
  resize();addEventListener("resize",resize,{passive:true});
  var visible=true,raf=null,t=0;
  new IntersectionObserver(function(es){visible=es[0].isIntersecting;
    if(visible&&!raf)loop();}).observe(host);
  document.addEventListener("visibilitychange",function(){
    if(!document.hidden&&visible&&!raf)loop();});
  function loop(){
    if(!visible||document.hidden){raf=null;return;}
    raf=requestAnimationFrame(loop);t+=.008;
    shards.forEach(function(m){m.rotation.x+=m.userData.rx;m.rotation.y+=m.userData.ry;
      m.position.y+=Math.sin(t*2+m.userData.ph)*.0035;});
    snow.rotation.y=t*.03;snow.position.y=-((t*.35)%1.2);
    group.rotation.y+=(mx*.35-group.rotation.y)*.04;
    group.rotation.x+=(my*.22-group.rotation.x)*.04;
    renderer.render(scene,cam);
  }
  loop();
  }catch(e){host.remove();}
}
})();
