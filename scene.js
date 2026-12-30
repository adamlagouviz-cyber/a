import * as THREE from "three";

// إعداد المشهد والكاميرا
const scene = new THREE.Scene();
// سماء ليلية سينمائية بتدرّج لوني
const skyCanvas=document.createElement("canvas"); skyCanvas.width=2; skyCanvas.height=512;
const skyCtx=skyCanvas.getContext("2d");
const skyGrad=skyCtx.createLinearGradient(0,0,0,512);
skyGrad.addColorStop(0,"#020817"); skyGrad.addColorStop(.48,"#102c48"); skyGrad.addColorStop(1,"#315a70");
skyCtx.fillStyle=skyGrad; skyCtx.fillRect(0,0,2,512);
const skyTexture=new THREE.CanvasTexture(skyCanvas);
scene.background=skyTexture;
scene.fog = new THREE.Fog(0x18394a, 58, 145);

const camera = new THREE.PerspectiveCamera(58, innerWidth/innerHeight, .1, 220);
camera.position.set(0, 6.2, 19);
camera.lookAt(0, 2.1, -10);

const renderer = new THREE.WebGLRenderer({antialias:true});
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.34;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);

// الإضاءة
scene.add(new THREE.HemisphereLight(0xdaf0ff, 0x29401d, 2.0));
const sun = new THREE.DirectionalLight(0xffffff, 3.0);
sun.position.set(-15, 28, 17);
sun.castShadow = true;
sun.shadow.mapSize.set(2048,2048);
sun.shadow.camera.left = -38; sun.shadow.camera.right = 38;
sun.shadow.camera.top = 38; sun.shadow.camera.bottom = -38;
sun.shadow.bias = -0.0002;
scene.add(sun);
const fill = new THREE.DirectionalLight(0xa8d7ff, 1.15);
fill.position.set(18, 13, -20);
scene.add(fill);
const stadiumAmbient=new THREE.AmbientLight(0x9bc9df,.32); scene.add(stadiumAmbient);

// نجوم بعيدة في السماء
const starPositions=[];
for(let i=0;i<260;i++) starPositions.push((Math.random()-.5)*150,18+Math.random()*55,-75-Math.random()*65);
const starGeo=new THREE.BufferGeometry(); starGeo.setAttribute('position',new THREE.Float32BufferAttribute(starPositions,3));
const stars=new THREE.Points(starGeo,new THREE.PointsMaterial({color:0xe5f4ff,size:.22,transparent:true,opacity:.78})); scene.add(stars);

const mat = (color, roughness=.8, metalness=0) =>
 new THREE.MeshStandardMaterial({color, roughness, metalness});

function box(w,h,d,color,x,y,z,roughness=.8){
 const m = new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(color,roughness));
 m.position.set(x,y,z); m.castShadow=true; m.receiveShadow=true; scene.add(m); return m;
}
function addLine(a,b,color=0xffffff,opacity=1){
 const g = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(...a),new THREE.Vector3(...b)]);
 const l = new THREE.Line(g,new THREE.LineBasicMaterial({color,transparent:opacity<1,opacity}));
 scene.add(l); return l;
}

// عشب الملعب بنقشة
const grassCanvas = document.createElement("canvas");
grassCanvas.width=512; grassCanvas.height=512;
const gctx=grassCanvas.getContext("2d");
for(let y=0;y<512;y+=2){
 for(let x=0;x<512;x+=2){
  const n=Math.random()*22;
  gctx.fillStyle=`rgb(${16+n*.25},${76+n},${27+n*.3})`;
  gctx.fillRect(x,y,2,2);
 }
}
const grassTexture=new THREE.CanvasTexture(grassCanvas);
grassTexture.wrapS=THREE.RepeatWrapping; grassTexture.wrapT=THREE.RepeatWrapping;
grassTexture.repeat.set(8,12);
const pitch=new THREE.Mesh(new THREE.PlaneGeometry(43,70),
 new THREE.MeshStandardMaterial({map:grassTexture,roughness:1}));
pitch.rotation.x=-Math.PI/2; pitch.position.set(0,-.16,-12);
pitch.receiveShadow=true; scene.add(pitch);

// شرائط العشب
for(let i=0;i<18;i++){
 const stripe=new THREE.Mesh(new THREE.PlaneGeometry(43,2),
  new THREE.MeshBasicMaterial({color:i%2?0x237a32:0x176629}));
 stripe.rotation.x=-Math.PI/2; stripe.position.set(0,-.145,20-i*4); scene.add(stripe);
}

// خطوط الملعب
const fieldY=.018;
addLine([-21,fieldY,22],[21,fieldY,22]);
addLine([-21,fieldY,-46],[21,fieldY,-46]);
addLine([-21,fieldY,22],[-21,fieldY,-46]);
addLine([21,fieldY,22],[21,fieldY,-46]);
addLine([-11,fieldY,-15],[11,fieldY,-15]);
addLine([-11,fieldY,-15],[-11,fieldY,-3]);
addLine([11,fieldY,-15],[11,fieldY,-3]);
addLine([-11,fieldY,-3],[11,fieldY,-3]);

const penaltySpot=new THREE.Mesh(new THREE.CircleGeometry(.13,24),new THREE.MeshBasicMaterial({color:0xffffff}));
penaltySpot.rotation.x=-Math.PI/2; penaltySpot.position.set(0,.025,8); scene.add(penaltySpot);

// مدرجات وجمهور
const fanColors=[0xff3434,0xffffff,0x2266ff,0xffcc22,0x22dd99,0x9933ff,0xeeeeee];
const fans=[];
for(const side of [-1,1]){
 box(8,5,62,0x263b58,side*24,2,-10);
 box(8.5,.45,62,0x17283d,side*24,4.7,-10);
 for(let row=0;row<6;row++){
  box(7.8,.3,61,0x354d69,side*(20+row*1.05),5+row*.48,-10);
  for(let i=0;i<48;i++){
   const group=new THREE.Group();
   const shirt=new THREE.Mesh(new THREE.SphereGeometry(.19,10,10),mat(fanColors[Math.floor(Math.random()*fanColors.length)]));
   shirt.scale.set(.85,1.2,.7); shirt.position.y=.12; group.add(shirt);
   const head=new THREE.Mesh(new THREE.SphereGeometry(.115,10,10),mat(0xd49a75));
   head.position.y=.39; group.add(head);
   group.position.set(side*(19+row*1.05),5.1+row*.48,18-i*1.18);
   scene.add(group); fans.push(group);
  }
 }
}
