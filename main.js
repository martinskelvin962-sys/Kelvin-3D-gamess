import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x8bd4ff);
scene.fog = new THREE.Fog(0x8bd4ff, 18, 55);
const camera = new THREE.PerspectiveCamera(65, innerWidth/innerHeight, 0.1, 100);
camera.position.set(0, 6, 10);
const renderer = new THREE.WebGLRenderer({antialias:true});
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
document.body.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xffffff, 0x557744, 2));
const sun = new THREE.DirectionalLight(0xffffff, 2.2);
sun.position.set(-5, 12, 8); sun.castShadow = true; scene.add(sun);

const ground = new THREE.Mesh(new THREE.BoxGeometry(14, .5, 48), new THREE.MeshStandardMaterial({color:0x39934b}));
ground.position.set(0,-.35,-15); ground.receiveShadow=true; scene.add(ground);
const path = new THREE.Mesh(new THREE.BoxGeometry(5,.04,48), new THREE.MeshStandardMaterial({color:0xc99b59}));
path.position.set(0,-.08,-15); scene.add(path);

for(let i=0;i<18;i++){
  const x = (i%2? -1:1)*5.2, z=-i*2.7;
  const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.18,.25,1.2,8),new THREE.MeshStandardMaterial({color:0x704326}));
  trunk.position.set(x,.35,z); trunk.castShadow=true; scene.add(trunk);
  const crown=new THREE.Mesh(new THREE.SphereGeometry(.9,12,10),new THREE.MeshStandardMaterial({color:0x218447}));
  crown.position.set(x,1.35,z); crown.castShadow=true; scene.add(crown);
}

const player = new THREE.Group();
const body = new THREE.Mesh(new THREE.BoxGeometry(.8,1.1,.55),new THREE.MeshStandardMaterial({color:0x2367e8}));
body.position.y=.85; body.castShadow=true; player.add(body);
const head = new THREE.Mesh(new THREE.SphereGeometry(.38,16,12),new THREE.MeshStandardMaterial({color:0xffc58b}));
head.position.y=1.62; head.castShadow=true; player.add(head);
const cap = new THREE.Mesh(new THREE.CylinderGeometry(.4,.4,.12,16),new THREE.MeshStandardMaterial({color:0xe63b32}));
cap.position.y=1.96; player.add(cap);
player.position.set(0,0,4); scene.add(player);

const coins=[];
for(let i=0;i<12;i++){
  const coin=new THREE.Mesh(new THREE.TorusGeometry(.32,.09,8,18),new THREE.MeshStandardMaterial({color:0xffd52a,metalness:.65,roughness:.25,emissive:0x664400}));
  coin.position.set((i%3-1)*1.5,1.05,-i*3); coin.castShadow=true; scene.add(coin); coins.push(coin);
}
const platforms=[];
for(let i=0;i<5;i++){
  const p=new THREE.Mesh(new THREE.BoxGeometry(2,.35,2),new THREE.MeshStandardMaterial({color:0x8d69c6}));
  p.position.set(i%2?2.2:-2.2,.55,-7-i*7); p.castShadow=true; scene.add(p); platforms.push(p);
}
const keys={}; let vertical=0, onGround=true, score=0;
function setKey(k,v){keys[k]=v}
addEventListener('keydown',e=>{setKey(e.key.toLowerCase(),true);if(e.code==='Space')jump()});
addEventListener('keyup',e=>setKey(e.key.toLowerCase(),false));
document.querySelectorAll('[data-key]').forEach(b=>{
  const k=b.dataset.key;
  b.addEventListener('pointerdown',e=>{e.preventDefault();setKey(k,true)});
  ['pointerup','pointerleave','pointercancel'].forEach(ev=>b.addEventListener(ev,()=>setKey(k,false)));
});
document.querySelector('#jump').addEventListener('pointerdown',e=>{e.preventDefault();jump()});
function jump(){if(onGround){vertical=.19;onGround=false}}
const status=document.querySelector('#status'), scoreEl=document.querySelector('#score');
const clock=new THREE.Clock();
function animate(){
  requestAnimationFrame(animate);
  const dt=Math.min(clock.getDelta(),.04);
  const speed=6*dt;
  if(keys.a||keys.arrowleft)player.position.x-=speed;
  if(keys.d||keys.arrowright)player.position.x+=speed;
  if(keys.w||keys.arrowup)player.position.z-=speed;
  if(keys.s||keys.arrowdown)player.position.z+=speed;
  player.position.x=THREE.MathUtils.clamp(player.position.x,-2.2,2.2);
  player.position.z=THREE.MathUtils.clamp(player.position.z,-27,5);
  vertical-=.55*dt; player.position.y+=vertical;
  if(player.position.y<=0){player.position.y=0;vertical=0;onGround=true}
  coins.forEach(c=>{
    c.rotation.y+=dt*2.8;
    if(c.visible && c.position.distanceTo(new THREE.Vector3(player.position.x,player.position.y+1,player.position.z))<.85){
      c.visible=false;score++;scoreEl.textContent='Moedas: '+score;
      if(score===coins.length)status.textContent='Parabéns! Você coletou tudo!';
    }
  });
  camera.position.x+=(player.position.x*.35-camera.position.x)*.06;
  camera.position.z=player.position.z+10;
  camera.lookAt(player.position.x,1,player.position.z-3);
  renderer.render(scene,camera);
}
animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
