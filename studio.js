/* ODDBEADS custom studio — one connected workbench: 3D bench, wearing, strand strip and bead tray share the same state. */
(()=>{
const T=window.THREE,$=id=>document.getElementById(id);
const P={necklace:{name:'목걸이',base:13000,min:35,max:45,step:.5},bracelet:{name:'팔찌',base:7000,min:12,max:15,step:.5},ring:{name:'반지',base:5000}};
const S={product:'necklace',mode:'bench',size:{necklace:45,bracelet:15,ring:12},mm:{necklace:10,bracelet:10,ring:6},
  slots:{necklace:[],bracelet:[],ring:[]},hist:{necklace:[],bracelet:[],ring:[]},sel:-1,char:'f',view:'front'};
let category='전체',colors=new Set(),texture='',query='';
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const won=n=>n.toLocaleString()+'원';
function notify(t){const e=$('toast');e.textContent=t;e.style.display='block';clearTimeout(notify.t);notify.t=setTimeout(()=>e.style.display='none',2400)}
const ringDia=n=>12.97+(n-1)/3;
const cap=(p=S.product)=>{const m=S.mm[p];return p==='ring'?Math.max(5,Math.floor(Math.PI*(ringDia(S.size.ring)+m)/m)):Math.max(6,Math.floor(S.size[p]*10/m))};
const Rad=(p=S.product)=>p==='ring'?(ringDia(S.size.ring)+S.mm.ring)/20:S.size[p]/(2*Math.PI);
const all=(p=S.product)=>{const a=S.slots[p];while(a.length<120)a.push(null);return a};
const cur=()=>all().slice(0,cap());
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const backOut=t=>{const c1=1.9,c3=c1+1;return 1+c3*Math.pow(t-1,3)+c1*Math.pow(t-1,2)};
function checkpoint(){const h=S.hist[S.product];h.push(all().slice());if(h.length>60)h.shift()}

/* ------------------------------------------------ white filler beads */
const whiteURL=[];
function whiteCanvas(v){const c=document.createElement('canvas');c.width=c.height=160;const g=c.getContext('2d');g.save();g.beginPath();g.arc(80,80,70,0,7);g.clip();
  let r=g.createRadialGradient(58,52,8,80,80,74);r.addColorStop(0,'#ffffff');r.addColorStop(.5,'#f3f0e8');r.addColorStop(1,'#c9c4b6');g.fillStyle=r;g.fillRect(0,0,160,160);
  if(v===1){g.strokeStyle='rgba(120,112,96,.26)';g.lineWidth=2.2;for(let k=-4;k<=4;k++){g.beginPath();g.ellipse(80,80,Math.abs(k)*16+2,72,0,0,7);g.stroke()}}
  if(v===2){let s=7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;for(let k=0;k<190;k++){g.fillStyle=`rgba(${120+rnd()*40|0},${110+rnd()*30|0},${95+rnd()*30|0},${.16+rnd()*.3})`;g.beginPath();g.arc(rnd()*160,rnd()*160,.8+rnd()*2.2,0,7);g.fill()}}
  if(v===0){g.strokeStyle='rgba(120,112,96,.18)';g.lineWidth=2;g.beginPath();g.arc(80,80,54,.3,2.2);g.stroke();g.beginPath();g.arc(80,80,40,3.6,5.4);g.stroke()}
  g.restore();g.fillStyle='rgba(255,255,255,.9)';g.beginPath();g.ellipse(55,48,17,10,-.6,0,7);g.fill();g.fillStyle='rgba(60,54,44,.16)';g.beginPath();g.arc(80,80,9,0,7);g.fill();
  g.strokeStyle='rgba(90,84,70,.35)';g.lineWidth=2.5;g.beginPath();g.arc(80,80,70,0,7);g.stroke();return c}
const whiteTex=[0,1,2].map(v=>{const c=whiteCanvas(v);whiteURL[v]=c.toDataURL();const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t});
const whiteScale=160/140;

/* ------------------------------------------------ bead photo textures */
const texCache=new Map();
function beadRec(id){let r=texCache.get(id);if(r)return r;r={tex:null,asp:1,ready:true,cbs:[]};texCache.set(id,r);return r}

/* ------------------------------------------------ renderer / scene */
let gl=true,renderer;
try{renderer=new T.WebGLRenderer({canvas:$('gl'),antialias:true,alpha:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));renderer.outputColorSpace=T.SRGBColorSpace}catch(e){gl=false;$('gl-fail').hidden=false}
const scene=new T.Scene(),camera=new T.PerspectiveCamera(30,1,.1,600);
scene.add(new T.HemisphereLight(0xffffff,0xd8cfc0,1.7));const sun=new T.DirectionalLight(0xffffff,2.1);sun.position.set(-20,40,50);scene.add(sun);
const pieceRoot=new T.Group();scene.add(pieceRoot);
const benchGroup=new T.Group();scene.add(benchGroup);
const wearRoot=new T.Group();scene.add(wearRoot);const neckRoot=new T.Group();wearRoot.add(neckRoot);
const handRoot=new T.Group();scene.add(handRoot);handRoot.visible=false;

/* bench decor: soft disc + cm ruler ring */
function radialTex(stops,size=256){const c=document.createElement('canvas');c.width=c.height=size;const g=c.getContext('2d');const r=g.createRadialGradient(size/2,size/2,0,size/2,size/2,size/2);stops.forEach(([o,col])=>r.addColorStop(o,col));g.fillStyle=r;g.fillRect(0,0,size,size);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
const discTex=radialTex([[0,'rgba(255,253,247,.95)'],[.7,'rgba(255,253,247,.7)'],[1,'rgba(255,253,247,0)']]);
const disc=new T.Mesh(new T.CircleGeometry(1,64),new T.MeshBasicMaterial({map:discTex,transparent:true,depthWrite:false}));disc.rotation.x=-Math.PI/2;disc.position.y=-.62;disc.renderOrder=-3;benchGroup.add(disc);
const ruler=new T.Mesh(new T.PlaneGeometry(2,2),new T.MeshBasicMaterial({transparent:true,depthWrite:false}));ruler.rotation.x=-Math.PI/2;ruler.position.y=-.6;ruler.renderOrder=-2;benchGroup.add(ruler);
function buildRuler(){const p=S.product,Rr=Rad(p),Ro=Rr+1.9,half=Ro+.3,px=1024,k=px/2/half;const c=document.createElement('canvas');c.width=c.height=px;const g=c.getContext('2d');g.translate(px/2,px/2);
  g.strokeStyle='rgba(32,32,30,.55)';g.fillStyle='rgba(32,32,30,.7)';g.lineWidth=2;g.beginPath();g.arc(0,0,(Rr+.85)*k,0,7);g.stroke();
  if(p==='ring'){g.font='600 30px Helvetica,Arial';g.textAlign='center';g.fillText(`${S.size.ring}호  Ø ${ringDia(S.size.ring).toFixed(1)}mm`,0,(Rr+1.55)*k+10)}
  else{const L=S.size[p];for(let i=0;i<=Math.floor(L);i++){const a=-Math.PI/2+i/L*Math.PI*2,big=i%5===0,r0=(Rr+.85)*k,r1=r0+(big?.5:.25)*k;g.lineWidth=big?3:1.6;g.beginPath();g.moveTo(Math.cos(a)*r0,Math.sin(a)*r0);g.lineTo(Math.cos(a)*r1,Math.sin(a)*r1);g.stroke();
    if(big&&i<L-.1){g.font='600 26px Helvetica,Arial';g.textAlign='center';g.textBaseline='middle';const rr=r1+22;g.fillText(String(i),Math.cos(a)*rr,Math.sin(a)*rr)}}
    g.font='600 30px Helvetica,Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(L+'cm',0,0)}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;if(ruler.material.map)ruler.material.map.dispose();ruler.material.map=t;ruler.material.needsUpdate=true;ruler.scale.setScalar(half);disc.scale.setScalar(Ro+2.2)}

/* ------------------------------------------------ characters + hand */
const CH={
 t:{name:'남성 · 티셔츠',s:29.6,nr:3.4,views:{front:{img:'necklace-character-male-tshirt-v1.png',cx:512,y0:822,yaw:0},side:{img:'necklace-character-male-tshirt-side-v1.png',cx:560,y0:806,yaw:-Math.PI/2},back:{img:'necklace-character-male-tshirt-back-v1.png',cx:516,y0:822,yaw:Math.PI}}},
 m:{name:'남성 · 민소매',s:29.6,nr:5.6,views:{front:{img:'necklace-character-male-v1.png',cx:512,y0:822,yaw:0}}},
 f:{name:'여성',s:27.2,nr:4.6,views:{front:{img:'tryon-woman-clean-v1.png',cx:512,y0:670,yaw:0}}}};
const VIEWNAME={front:'정면',side:'옆',back:'뒤'};
const charMesh=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({transparent:true,alphaTest:.5,side:T.DoubleSide}));wearRoot.add(charMesh);wearRoot.visible=false;
const charTex=new Map();
const domChar=document.createElement('img');domChar.className='local-tryon-character';domChar.alt='목걸이 착용 모델';$('stage').append(domChar);
function loadChar(){const c=CH[S.char],v=c.views[S.view]||c.views.front;neckRoot.rotation.y=v.yaw;charMesh.visible=false;const filename=(S.char==='t'&&S.view==='front')?'tryon-male-full-shoulders.png':v.img;domChar.src='assets/'+filename;domChar.onload=()=>{const full=filename==='tryon-male-full-shoulders.png';const cx=full?domChar.naturalWidth*.5:v.cx,y0=full?domChar.naturalHeight*.435:v.y0;charMesh.scale.set(domChar.naturalWidth/c.s,domChar.naturalHeight/c.s,1);charMesh.position.set((domChar.naturalWidth/2-cx)/c.s,(y0-domChar.naturalHeight/2)/c.s,0)}}
const skin=new T.MeshStandardMaterial({color:0xe9c0a3,roughness:.68});
const hand={fore:new T.Mesh(new T.CylinderGeometry(1.7,2,16,40),skin),palm:new T.Mesh(new T.SphereGeometry(1,40,28),skin),fing:[],thumb:null};
hand.palm.scale.set(3.4,4.2,1.45);hand.palm.position.set(0,4.3,0);handRoot.add(hand.fore,hand.palm);
const FX=[-2.4,-.8,.75,2.2],FL=[6.6,7.5,7.0,5.6],FA=[.16,.05,0,-.13];
FX.forEach((x,i)=>{const m=new T.Mesh(new T.CapsuleGeometry(.76,FL[i]-1.52,6,16),skin);const th=FA[i];m.rotation.z=th;m.position.set(x-Math.sin(th)*FL[i]/2,7.5+Math.cos(th)*FL[i]/2,0);handRoot.add(m);hand.fing.push(m)});
hand.thumb=new T.Mesh(new T.CapsuleGeometry(.85,4,6,16),skin);hand.thumb.rotation.z=.95;hand.thumb.position.set(-3-Math.sin(.95)*2.8,2.4+Math.cos(.95)*2.8,.15);handRoot.add(hand.thumb);
const RING_Y=10.3,RING_X=FX[2];
const handScale=()=>S.product==='bracelet'?.72:1;
function fitHand(){const p=S.product,hs=handScale();handRoot.scale.setScalar(hs);
  const wr=p==='bracelet'?Math.max(1.2,Math.min(2.7,(Rad('bracelet')-S.mm.bracelet/20-.1)/hs)):1.8;hand.fore.geometry.dispose();hand.fore.geometry=new T.CylinderGeometry(wr*.93,wr*1.12,16,40);hand.fore.position.y=-8;
  const fr=p==='ring'?Math.max(.55,Math.min(1.15,ringDia(S.size.ring)/20-.02)):.78;const L=FL[2];hand.fing[2].geometry.dispose();hand.fing[2].geometry=new T.CapsuleGeometry(fr,Math.max(.5,L-2*fr),6,16)}

/* ------------------------------------------------ bead sprites */
const ringTex=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.strokeStyle='#f03c27';g.lineWidth=7;g.beginPath();g.arc(64,64,56,0,7);g.stroke();g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=2;g.beginPath();g.arc(64,64,61,0,7);g.stroke();const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t})();
const selRing=new T.Sprite(new T.SpriteMaterial({map:ringTex,transparent:true,depthTest:false,depthWrite:false}));selRing.renderOrder=20;selRing.visible=false;pieceRoot.add(selRing);
const shadowTex=radialTex([[0,'rgba(40,34,24,.34)'],[.6,'rgba(40,34,24,.14)'],[1,'rgba(40,34,24,0)']],128);
const threadMat=new T.MeshBasicMaterial({color:0xb9a384,depthWrite:false});let thread=null,threadDirty=true;
let beads=[];const tmpV=new T.Vector3(),tmpV2=new T.Vector3(),tmpV3=new T.Vector3(),raycaster=new T.Raycaster();
const trans={k:1,dur:.9,fromXf:{p:new T.Vector3(),q:new T.Quaternion()}};
function clearBeads(){beads.forEach(b=>b.photo?.remove());beads.forEach(b=>{pieceRoot.remove(b.sp);b.sp.material.dispose();benchGroup.remove(b.sh)});beads=[];if(thread){pieceRoot.remove(thread);thread.geometry.dispose();thread=null}}
function rebuildBeads(){clearBeads();const n=cap();for(let i=0;i<n;i++){const sp=new T.Sprite(new T.SpriteMaterial({transparent:true,depthWrite:false}));sp.renderOrder=2;pieceRoot.add(sp);
  const sh=new T.Mesh(new T.CircleGeometry(1,20),new T.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.renderOrder=-1;benchGroup.add(sh);
  beads.push({i,sp,sh,id:undefined,wv:(i*5+(i>>1)*3)%3,rot:Math.sin(i*12.9898)*.35,pos:new T.Vector3(),from:new T.Vector3(),to:new T.Vector3(),off:new T.Vector3(),pop:1,popAt:0,hv:0,hideUntil:0,sx:1,sy:1})}
  syncBeads(true);beads.forEach(b=>{const img=document.createElement('img');img.className='local-selected-bead';img.alt='';$('stage').append(img);b.photo=img})}
function skinBead(b){const id=cur()[b.i],m=b.sp.material,box=S.mm[S.product]/10;
  if(id==null){m.map=whiteTex[b.wv];m.rotation=b.rot;m.opacity=1;b.sx=b.sy=box*whiteScale;m.needsUpdate=true;return}
  // The exact catalog photo is displayed in a DOM layer, which also works from file://.
  m.map=whiteTex[0];m.opacity=0;m.needsUpdate=true;b.sx=b.sy=box;
}

function syncBeads(force){const ids=cur();beads.forEach(b=>{if(force||b.id!==ids[b.i]){const was=b.id!==undefined;b.id=ids[b.i];skinBead(b)}})}
function popBead(i,delay=0){const b=beads[i];if(!b)return;b.pop=0;b.popAt=performance.now()+delay}
function rebuildThread(){if(!beads.length)return;if(thread){pieceRoot.remove(thread);thread.geometry.dispose()}
  if(S.mode==='wear'&&S.product!=='necklace'&&face.on){thread=null;return}
  const wearing=S.mode==='wear'&&S.product==='necklace';
  const visible=wearing?beads.filter(b=>b.pos.z>=0).sort((u,w)=>((u.i/beads.length+.5)%1)-((w.i/beads.length+.5)%1)):beads;
  if(visible.length<2)return;
  const curve=new T.CatmullRomCurve3(visible.map(b=>tmpV.clone().copy(b.pos).add(b.off)),!wearing,'centripetal');thread=new T.Mesh(new T.TubeGeometry(curve,visible.length*3,.035,5,!wearing),threadMat);thread.renderOrder=0;pieceRoot.add(thread)}

/* ------------------------------------------------ camera try-on (face for necklace, hand for bracelet / ring; frames are processed only inside this browser) */
const MP='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
const MP_MODELS={face:'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task',hand:'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task'};
const HINT={face:'얼굴과 어깨가 보이게 조금 떨어져 앉아줘 · 카메라 영상은 이 기기 안에서만 처리돼 · 비즈를 누르면 그 자리를 바꿀 수 있어',hand:'손을 카메라에 활짝 펴서 보여줘 · 카메라 영상은 이 기기 안에서만 처리돼 · 비즈를 누르면 그 자리를 바꿀 수 있어'};
const LOST={face:'얼굴이 보이지 않아 · 카메라 쪽을 바라봐줘',hand:'손이 보이지 않아 · 손을 카메라에 보여줘'};
const FINGERS=['엄지','검지','중지','약지','새끼'],FING_BONE=[[2,3],[5,6],[9,10],[13,14],[17,18]];   // 손가락별 첫 마디(손가락 뿌리 → 첫 관절) 랜드마크
const WRIST_OFF=2.5;   // 팔찌가 걸리는 위치(손목에서 팔 쪽으로 cm)
let neckOff=1.5;try{const v=parseFloat(localStorage.getItem('oddbeads-neck-offset'));if(isFinite(v))neckOff=Math.max(-3,Math.min(10,v))}catch{}   // 목걸이가 걸리는 높이(턱 아래 cm) · ▲▼ 버튼으로 조절하고 브라우저에 기억해
function nudgeNeck(d){neckOff=Math.max(-3,Math.min(10,Math.round((neckOff+d)*10)/10));try{localStorage.setItem('oddbeads-neck-offset',String(neckOff))}catch{}}
const kindOf=()=>S.product==='necklace'?'face':'hand';
const trkP=new T.Vector3(),trkQ=new T.Quaternion(),ONE3=new T.Vector3(1,1,1),UP=new T.Vector3(0,1,0);
const face={on:false,busy:false,kind:'face',lms:{},stream:null,lastT:-1,has:false,lost:false,miss:0,finger:3,bg:0,seg:null,segLoading:false,segA:null,segW:0,segH:0,map:{ox:0,oy:0,dw:1,dh:1},mask:0,mk:null,tris:null,dots:null,gap:8,fw0:1,tx:0,ty:0,tppc:1,troll:0,tyaw:0,x:0,y:0,ppc:1,roll:0,yaw:0,dir:new T.Vector3(0,1,0),tdir:new T.Vector3(0,1,0)};
const domVideo=document.createElement('video');domVideo.className='local-face-video';domVideo.muted=true;domVideo.playsInline=true;domVideo.setAttribute('aria-hidden','true');$('stage').prepend(domVideo);
function faceUI(){$('stage').dataset.face=face.on?'on':'';buildWearBar()}
async function makeLandmarker(kind){
  const mod=await import(MP+'/vision_bundle.mjs');
  const files=await mod.FilesetResolver.forVisionTasks(MP+'/wasm');
  const Cls=kind==='face'?mod.FaceLandmarker:mod.HandLandmarker;
  const opt=d=>Object.assign({baseOptions:{modelAssetPath:MP_MODELS[kind],delegate:d},runningMode:'VIDEO'},kind==='face'?{numFaces:1}:{numHands:1});
  try{return await Cls.createFromOptions(files,opt('GPU'))}catch{return await Cls.createFromOptions(files,opt('CPU'))}}
async function ensureLm(kind){if(!face.lms[kind])face.lms[kind]=await makeLandmarker(kind);return face.lms[kind]}
/* reset the tracker whenever the camera starts or the product (face ↔ hand) changes */
function retrack(){
  const k=face.kind=kindOf(),W=stage.clientWidth,H=stage.clientHeight;
  face.has=false;face.lost=false;face.miss=0;face.lastT=-1;
  face.x=face.tx=W/2;face.y=face.ty=H*(k==='face'?.74:.5);face.ppc=face.tppc=H/(k==='face'?36:22);face.roll=face.troll=0;face.yaw=face.tyaw=0;face.dir.set(0,1,0);face.tdir.set(0,1,0);
  if(face.lms[k])$('hint').textContent=HINT[k];
  else{$('hint').textContent='인식 모델을 불러오는 중…';ensureLm(k).then(()=>{if(face.on&&face.kind===k)$('hint').textContent=HINT[k]}).catch(()=>notify('인식 모델을 불러오지 못했어 · 인터넷 연결을 확인해줘'))}}
async function startFace(){
  if(face.on||face.busy)return;
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){notify('이 브라우저에서는 카메라를 쓸 수 없어');return}
  face.busy=true;faceUI();notify(kindOf()==='face'?'카메라와 얼굴 인식을 준비하고 있어…':'카메라와 손 인식을 준비하고 있어…');let msg='';
  try{
    face.stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:1280},height:{ideal:720}},audio:false});
    domVideo.srcObject=face.stream;await domVideo.play();
    await ensureLm(kindOf());
    if(S.mode!=='wear')throw Object.assign(new Error('left'),{name:'Left'});
    face.on=true;retrack();
  }catch(err){
    const n=err&&err.name;
    msg=n==='NotAllowedError'?'카메라 권한을 허용해줘 · 주소창의 카메라 아이콘에서 바꿀 수 있어':n==='NotFoundError'?'연결된 카메라를 찾지 못했어':n==='Left'?'':'인식 모델을 불러오지 못했어 · 인터넷 연결을 확인하고 다시 눌러줘';
    if(face.stream&&n!=='NotAllowedError'&&n!=='NotFoundError'&&n!=='Left'){face.kind=kindOf();face.on=true;face.noModel=true;try{retrack()}catch{}msg='얼굴 인식 모델은 못 불러왔지만 사진은 찍을 수 있어 · 비즈를 직접 올려놓고 찰칵을 눌러줘'}else stopFace(true)}
  face.busy=false;faceUI();
  if(face.on){setGoals(false);threadDirty=true;notify(face.kind==='face'?'얼굴을 비추면 목걸이가 따라와':S.product==='ring'?'손을 비추고 반지 낄 손가락을 골라봐':'손을 비추면 팔찌가 손목에 걸려')}else if(msg)notify(msg);if(face.on&&msg)notify(msg)}
function stopFace(noRefresh){
  if(face.stream){face.stream.getTracks().forEach(t=>t.stop());face.stream=null}
  domVideo.pause();domVideo.srcObject=null;
  const was=face.on;face.on=false;face.has=false;neckRoot.position.set(0,0,0);neckRoot.rotation.set(0,0,0);threadDirty=true;faceUI();
  if(was&&!noRefresh){applyMode(false);retarget(false)}}
function trackFace(now,dt){
  const kind=face.kind,lm=face.lms[kind],v=domVideo,W=stage.clientWidth,H=stage.clientHeight;
  if(v.videoWidth){const sc=Math.max(W/v.videoWidth,H/v.videoHeight);face.map={ox:(W-v.videoWidth*sc)/2,oy:(H-v.videoHeight*sc)/2,dw:v.videoWidth*sc,dh:v.videoHeight*sc}}
  if(lm&&v.readyState>=2&&v.videoWidth&&v.currentTime!==face.lastT){
    face.lastT=v.currentTime;let p=null;
    try{const r=lm.detectForVideo(v,now);p=kind==='face'?(r&&r.faceLandmarks&&r.faceLandmarks[0]):(r&&r.landmarks&&r.landmarks[0])}catch{}
    if(needSeg())segStep(now);
    if(p){
      /* video is shown mirrored with object-fit:cover, so map normalized landmarks to stage pixels the same way (x right, y down, z toward camera) */
      const sc=Math.max(W/v.videoWidth,H/v.videoHeight),dw=v.videoWidth*sc,dh=v.videoHeight*sc,ox=(W-dw)/2,oy=(H-dh)/2;
      const pt=i=>({x:ox+(1-p[i].x)*dw,y:oy+p[i].y*dh,z:-p[i].z*dw});
      if(kind==='face'){
        const L=pt(234),R=pt(454),C=pt(152),F=pt(10),N=pt(1);
        const fw=Math.hypot(R.x-L.x,R.y-L.y),fl=Math.hypot(C.x-F.x,C.y-F.y)||1;
        const ppc=Math.max(fw/14.5,fl/18);                 // screen pixels per real cm (face ≈ 14.5cm wide, ≈ 18cm tall)
        const dx=(C.x-F.x)/fl,dy=(C.y-F.y)/fl;             // "down" direction of the head
        face.tppc=ppc;face.tx=C.x+dx*neckOff*ppc;face.ty=C.y+dy*neckOff*ppc;   // neck ring sits neckOff cm below the chin
        face.troll=Math.atan2(dx,dy);
        face.tyaw=Math.asin(Math.max(-1,Math.min(1,(N.x-(L.x+R.x)/2)/Math.max(1,fw/2))))*.55;
        if(!face.mk)face.mk=M_ALL.map(pt);else M_ALL.forEach((id,k)=>{const q=pt(id),m=face.mk[k];m.x+=(q.x-m.x)*.6;m.y+=(q.y-m.y)*.6;m.z+=(q.z-m.z)*.6});
      }else{
        const w0=pt(0),m9=pt(9),i5=pt(5),k17=pt(17);
        const ppc=Math.max(Math.hypot(i5.x-k17.x,i5.y-k17.y)/7.5,Math.hypot(w0.x-m9.x,w0.y-m9.y)/10);   // palm ≈ 7.5cm wide, wrist→middle knuckle ≈ 10cm
        let a,c,t;
        if(S.product==='ring'){const bn=FING_BONE[face.finger];a=pt(bn[0]);c=pt(bn[1]);t=.45;   // 고른 손가락 첫 마디의 가운데에 낀다
          face.tdir.set(c.x-a.x,-(c.y-a.y),(c.z-a.z)*.5)}
        else{a=w0;c=m9;t=0;face.tdir.set(a.x-c.x,-(a.y-c.y),(a.z-c.z)*.5)}   // 팔찌: 손목에서 팔 쪽으로
        if(face.tdir.lengthSq()<1e-6)face.tdir.set(0,1,0);face.tdir.normalize();face.tdir.z+=.3;face.tdir.normalize();   // 살짝 카메라 쪽으로 기울여서 비즈 줄이 곡선으로 보이게
        face.tppc=ppc;
        if(S.product==='ring'){face.tx=a.x+(c.x-a.x)*t;face.ty=a.y+(c.y-a.y)*t}
        else{face.tx=a.x+face.tdir.x*WRIST_OFF*ppc;face.ty=a.y-face.tdir.y*WRIST_OFF*ppc}
      }
      if(!face.has){face.x=face.tx;face.y=face.ty;face.ppc=face.tppc;face.roll=face.troll;face.yaw=face.tyaw;face.dir.copy(face.tdir);face.has=true}
      face.miss=0;if(face.lost){face.lost=false;$('hint').textContent=HINT[kind]}
    }else if(++face.miss>25&&!face.lost){face.lost=true;$('hint').textContent=LOST[kind]}}
  const f=1-Math.exp(-dt*16);
  face.x+=(face.tx-face.x)*f;face.y+=(face.ty-face.y)*f;face.ppc+=(face.tppc-face.ppc)*f;face.roll+=(face.troll-face.roll)*f;face.yaw+=(face.tyaw-face.yaw)*f;face.dir.lerp(face.tdir,f).normalize();
  const ppc=Math.max(4,face.ppc);
  /* 1 world unit = 1 cm: put the camera so that 1cm covers exactly `ppc` pixels, then drop the piece on the tracked anchor */
  goal.t.set(0,0,0);goal.yaw=0;goal.pitch=0;goal.dist=H/(2*tanH*ppc);
  cam.t.set(0,0,0);cam.yaw=0;cam.pitch=0;cam.dist=goal.dist;
  if(kind==='face'){neckRoot.position.set((face.x-W/2)/ppc,-(face.y-H/2)/ppc,0);neckRoot.rotation.set(0,face.yaw,face.roll);drawMask(W,H)}
  else{trkP.set((face.x-W/2)/ppc,-(face.y-H/2)/ppc,0);trkQ.setFromUnitVectors(UP,face.dir)}
  drawBg(W,H)}
/* ------------------------------------------------ geometric mask (face landmarks → flat-shaded low-poly mask) + photo save */
const M_OVAL=[10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,127,162,21,54,103,67,109];
const M_BROW_L=[70,63,105,66,107],M_BROW_R=[336,296,334,293,300],M_EYE_L=[33,160,159,158,133,153,145,144],M_EYE_R=[362,385,386,387,263,373,374,380];
const M_LIPS=[61,185,40,39,37,0,267,269,270,409,291,375,321,405,314,17,84,181,91,146];
const M_DELA=[...M_OVAL,...M_BROW_L,...M_BROW_R,168,6,197,195,5,4,1,98,327,2,50,280,205,425,151,9,199,175,33,133,362,263,61,291,0,17];
const M_ALL=[...new Set([...M_DELA,...M_EYE_L,...M_EYE_R,...M_LIPS])],MKI={};M_ALL.forEach((id,k)=>MKI[id]=k);
const MASKS=[null,{name:'체리',lo:'#7A0E12',hi:'#FF5A5A',lip:'#1A0606'},{name:'모노',lo:'#171717',hi:'#F4F2EE',lip:'#FF2D2D'},{name:'믹스',cols:['#FF2D2D','#111111','#F7F6F4','#FF7A7A'],lip:'#FF2D2D'},{name:'글리치',glitch:true},{name:'레고',lego:true}];
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const maskCv=document.createElement('canvas');maskCv.className='local-face-mask';$('stage').prepend(maskCv);
function delaunay(P){   // Bowyer–Watson, only run once on a near-frontal frame
  const n=P.length;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;P.forEach(q=>{x0=Math.min(x0,q.x);y0=Math.min(y0,q.y);x1=Math.max(x1,q.x);y1=Math.max(y1,q.y)});
  const dm=Math.max(x1-x0,y1-y0)*20,mx=(x0+x1)/2,my=(y0+y1)/2,pts=P.concat([{x:mx-dm,y:my-dm},{x:mx,y:my+dm},{x:mx+dm,y:my-dm}]);
  const circ=t=>{const[a,b,c]=t.map(i=>pts[i]),d=2*(a.x*(b.y-c.y)+b.x*(c.y-a.y)+c.x*(a.y-b.y));if(Math.abs(d)<1e-12)return null;
    const a2=a.x*a.x+a.y*a.y,b2=b.x*b.x+b.y*b.y,c2=c.x*c.x+c.y*c.y,ux=(a2*(b.y-c.y)+b2*(c.y-a.y)+c2*(a.y-b.y))/d,uy=(a2*(c.x-b.x)+b2*(a.x-c.x)+c2*(b.x-a.x))/d;return{x:ux,y:uy,r2:(a.x-ux)**2+(a.y-uy)**2}};
  let tris=[[n,n+1,n+2]];
  for(let i=0;i<n;i++){const q=pts[i],bad=[],keep=[];tris.forEach(t=>{const c=circ(t);if(c&&(q.x-c.x)**2+(q.y-c.y)**2<c.r2)bad.push(t);else keep.push(t)});
    const edges=[];bad.forEach(t=>[[t[0],t[1]],[t[1],t[2]],[t[2],t[0]]].forEach(e=>{const k=edges.findIndex(f=>(f[0]===e[1]&&f[1]===e[0])||(f[0]===e[0]&&f[1]===e[1]));if(k>=0)edges.splice(k,1);else edges.push(e)}));
    tris=keep.concat(edges.map(e=>[e[0],e[1],i]))}
  return tris.filter(t=>t.every(i=>i<n))}
function inPoly(x,y,poly){let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a.y>y)!==(b.y>y)&&x<(b.x-a.x)*(y-a.y)/(b.y-a.y)+a.x)c=!c}return c}
function drawMask(W,H){
  const s=Math.min(2,devicePixelRatio||1);if(maskCv.width!==Math.round(W*s)||maskCv.height!==Math.round(H*s)){maskCv.width=Math.round(W*s);maskCv.height=Math.round(H*s)}
  const g=maskCv.getContext('2d');g.setTransform(s,0,0,s,0,0);g.clearRect(0,0,W,H);
  if(!face.mask||!face.has||!face.mk)return;
  const P=i=>face.mk[MKI[i]],M=MASKS[face.mask];
  if(M.glitch){drawGlitch(g,W,H,P);return}
  if(M.lego){drawLegoPerson(g,W,H,P);return}
  const holesNow=()=>{const hs=[M_EYE_L,M_EYE_R].map(E=>{const q=E.map(P),cx=q.reduce((a,b)=>a+b.x,0)/q.length,cy=q.reduce((a,b)=>a+b.y,0)/q.length;return q.map(b=>({x:cx+(b.x-cx)*1.5,y:cy+(b.y-cy)*2}))});
    const lx=M_LIPS.reduce((a,i)=>a+P(i).x,0)/M_LIPS.length,ly=M_LIPS.reduce((a,i)=>a+P(i).y,0)/M_LIPS.length;hs.push(M_LIPS.map(i=>({x:lx+(P(i).x-lx)*1.2,y:ly+(P(i).y-ly)*1.35})));return hs};
  const fwNow=Math.hypot(P(234).x-P(454).x,P(234).y-P(454).y)||1;
  if(!face.dots){if(Math.abs(face.tyaw)>.1)return;   // 정면을 볼 때 한 번만 면 구조와 도트 격자를 만든다 (이후엔 얼굴에 붙어서 같이 움직여)
    const oval=M_OVAL.map(P),idx=M_DELA.filter((v,k)=>M_DELA.indexOf(v)===k);
    face.tris=delaunay(idx.map(i=>({x:P(i).x,y:P(i).y}))).map(t=>t.map(k=>idx[k])).filter(t=>{const a=P(t[0]),b=P(t[1]),c=P(t[2]);return inPoly((a.x+b.x+c.x)/3,(a.y+b.y+c.y)/3,oval)});
    const holes=holesNow(),gap=Math.max(5,fwNow/24),xs=oval.map(q=>q.x),ys=oval.map(q=>q.y),dots=[];
    for(let y=Math.min(...ys),row=0;y<=Math.max(...ys);y+=gap*.866,row++)for(let x=Math.min(...xs)+(row%2?gap/2:0);x<=Math.max(...xs);x+=gap){
      if(!inPoly(x,y,oval)||holes.some(h=>inPoly(x,y,h)))continue;
      for(let k=0;k<face.tris.length;k++){const t=face.tris[k],A=P(t[0]),B=P(t[1]),C=P(t[2]),den=(B.y-C.y)*(A.x-C.x)+(C.x-B.x)*(A.y-C.y);if(Math.abs(den)<1e-6)continue;
        const u=((B.y-C.y)*(x-C.x)+(C.x-B.x)*(y-C.y))/den,v=((C.y-A.y)*(x-C.x)+(A.x-C.x)*(y-C.y))/den,w=1-u-v;if(u>=-1e-6&&v>=-1e-6&&w>=-1e-6){dots.push({t:k,u,v,w});break}}}
    face.gap=gap;face.fw0=fwNow;face.dots=dots}
  const R=face.gap*fwNow/face.fw0;   // 얼굴이 커지면 도트도 같이 커진다
  const lo=M.lo&&hex(M.lo),hi=M.hi&&hex(M.hi),cols=M.cols&&M.cols.map(hex);
  const lits=face.tris.map(t=>{const A=P(t[0]),B=P(t[1]),C=P(t[2]),ux=B.x-A.x,uy=B.y-A.y,uz=B.z-A.z,vx=C.x-A.x,vy=C.y-A.y,vz=C.z-A.z;let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;if(nz<0){nx=-nx;ny=-ny;nz=-nz}
    const len=Math.hypot(nx,ny,nz)||1;return Math.max(0,Math.min(1,((-.35*nx-.55*ny+.76*nz)/len-.35)/.65))});   // 왼쪽 위에서 빛이 온다고 보고 면마다 밝기를 계산
  face.dots.forEach((d,n)=>{const t=face.tris[d.t],A=P(t[0]),B=P(t[1]),C=P(t[2]),lit=lits[d.t];
    let rgb;if(lo)rgb=lo.map((c,i)=>Math.round(c+(hi[i]-c)*lit));else{const base=cols[(n*5+(n>>3))%cols.length];rgb=base.map(c=>Math.min(255,Math.round(c*(.75+.25*lit))))}
    g.fillStyle=`rgba(${rgb[0]},${rgb[1]},${rgb[2]},.93)`;g.beginPath();g.arc(A.x*d.u+B.x*d.v+C.x*d.w,A.y*d.u+B.y*d.v+C.y*d.w,R*(.17+.3*lit),0,7);g.fill()});
  /* 얼굴 윤곽과 눈·입 테두리도 도트로 — 내 눈·입은 그대로 보인다 */
  const along=(poly,step,r,col)=>{g.fillStyle=col;let carry=0;for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],L=Math.hypot(b.x-a.x,b.y-a.y);let d=carry;
      for(;d<=L;d+=step){const f=L?d/L:0;g.beginPath();g.arc(a.x+(b.x-a.x)*f,a.y+(b.y-a.y)*f,r,0,7);g.fill()}carry=d-L}};
  along(M_OVAL.map(P),R*.95,R*.24,'#111');holesNow().forEach(h=>along(h,R*.7,R*.13,'rgba(17,17,17,.85)'))}
/* 글리치 캐릭터: 내 얼굴(실제 카메라 화면)을 흑백 도트 블록으로 쪼개고, 얼굴에 붙은 네온 블록·선·디더링을 얹는다 */
const gl4={c:document.createElement('canvas'),blocks:[],ep:-1};
const NEON=[['#ff4fd8','#8a5cff'],['#18e0ff','#2a4bff'],['#d6ff3a','#7dff6a'],['#ff7a18','#ff2d2d'],['#fff35c','#ff9a3c'],['#3dffb0','#18c8ff'],['#ff3df0','#ff8a3d'],['#7a5cff','#18e0ff']];
function rng(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}}
function newBlock(r){const k=r();return{u:(r()-.5)*2.4,v:-1.1+r()*2.6,w:.04+r()*r()*.6,h:.02+r()*.15,pal:NEON[(r()*NEON.length)|0],kind:k<.46?'grad':k<.64?'frame':k<.78?'dither':k<.9?'gray':'line',ang:r()*6.28,seed:(r()*1e9)|0}}
function drawGlitch(g,W,H,P){
  const v=domVideo;if(!v.videoWidth)return;
  const now=performance.now(),ep=Math.floor(now/260),oval=M_OVAL.map(P);
  const cx=oval.reduce((a,q)=>a+q.x,0)/oval.length,cy=oval.reduce((a,q)=>a+q.y,0)/oval.length,fw=Math.hypot(P(234).x-P(454).x,P(234).y-P(454).y)||60,b=Math.max(5,fw/26);
  if(!gl4.blocks.length){const r=rng(7);for(let i=0;i<64;i++)gl4.blocks.push(newBlock(r))}
  if(ep!==gl4.ep){gl4.ep=ep;for(let i=0;i<14;i++)gl4.blocks[(Math.random()*gl4.blocks.length)|0]=newBlock(Math.random)}   // 0.26초마다 블록 일부가 바뀐다
  if(!(face.bg&&face.segA)){g.fillStyle='#000';g.fillRect(0,0,W,H)}   // 레고 배경을 켠 경우엔 검정 배경을 깔지 않는다
  /* 머리(머리카락 포함) + 어깨 실루엣만 보이게 */
  g.save();g.beginPath();oval.forEach((q,k)=>{const x=cx+(q.x-cx)*1.16,y=q.y<cy?cy+(q.y-cy)*1.5:cy+(q.y-cy)*1.08;k?g.lineTo(x,y):g.moveTo(x,y)});g.closePath();
  const chin=P(152).y;g.moveTo(cx-fw*.55,chin+fw*.2);g.lineTo(cx-fw*2,H+10);g.lineTo(cx+fw*2,H+10);g.lineTo(cx+fw*.55,chin+fw*.2);g.closePath();g.clip();
  /* 카메라 화면을 크게 쪼개서(도트) 흑백으로 */
  const sw=Math.ceil(W/b),sh=Math.ceil(H/b),c=gl4.c;if(c.width!==sw||c.height!==sh){c.width=sw;c.height=sh}
  const q=c.getContext('2d',{willReadFrequently:true}),sc=Math.max(sw/v.videoWidth,sh/v.videoHeight),dw=v.videoWidth*sc,dh=v.videoHeight*sc;
  q.setTransform(-1,0,0,1,sw,0);q.drawImage(v,(sw-dw)/2,(sh-dh)/2,dw,dh);q.setTransform(1,0,0,1,0,0);
  const id=q.getImageData(0,0,sw,sh),a=id.data;for(let i=0;i<a.length;i+=4){let y=.299*a[i]+.587*a[i+1]+.114*a[i+2];y=Math.max(0,Math.min(255,(y-128)*1.55+138));y=Math.round(y/255*6)/6*255;a[i]=a[i+1]=a[i+2]=y}q.putImageData(id,0,0);
  g.imageSmoothingEnabled=false;const rr=rng(ep*977+3);
  for(let r=0;r<sh;r++){const off=rr()<.07?(rr()-.5)*7*b:0;g.drawImage(c,0,r,sw,1,off,r*b,sw*b,b+.6)}   // 가끔 줄이 옆으로 밀리는 글리치
  g.restore();
  /* 얼굴에 붙어서 같이 움직이는 네온 블록·프레임·선·디더링 */
  const snap=x=>Math.round(x/b)*b;
  gl4.blocks.forEach(B=>{const x=snap(cx+B.u*fw),y=snap(cy+B.v*fw),w=Math.max(b,snap(B.w*fw)),h=Math.max(b,snap(B.h*fw));
    if(B.kind==='grad'){const gr=g.createLinearGradient(x,y,x+w*Math.cos(B.ang)*.8+w*.2,y+h+w*Math.sin(B.ang)*.4);gr.addColorStop(0,B.pal[0]);gr.addColorStop(1,B.pal[1]);g.fillStyle=gr;g.globalAlpha=.93;g.fillRect(x,y,w,h);g.globalAlpha=1}
    else if(B.kind==='frame'){g.strokeStyle=['#ffffff','#ffa24a','#5ad7ff','#9a7cff'][B.seed%4];g.lineWidth=1;g.strokeRect(x+.5,y+.5,w,h);g.globalAlpha=.55;g.beginPath();g.moveTo(B.seed%2?x+w:x,y+h*.5);g.lineTo(B.seed%2?W:0,y+h*.5);g.stroke();g.globalAlpha=1}
    else if(B.kind==='dither'){const st=Math.max(2,Math.round(b/3));g.fillStyle=B.pal[B.seed%2];for(let yy=y,row=0;yy<y+h;yy+=st*2,row++)for(let xx=x+(row%2?st:0);xx<x+w;xx+=st*2)g.fillRect(xx,yy,st,st)}
    else if(B.kind==='gray'){g.fillStyle=['#9a9a9a','#e6e6e6','#5a5a5a'][B.seed%3];g.fillRect(x,y,w,Math.max(b,h*.6))}
    else{g.fillStyle='rgba(255,255,255,.75)';g.fillRect(B.seed%2?x:0,y,B.seed%2?W-x:x+w,1)}})}
function photoCanvas(){
  const W=stage.clientWidth,H=stage.clientHeight,sc0=Math.min(2,devicePixelRatio||1),cv=document.createElement('canvas');cv.width=Math.round(W*sc0);cv.height=Math.round(H*sc0);
  const g=cv.getContext('2d');g.fillStyle='#F7F6F4';g.fillRect(0,0,cv.width,cv.height);
  const v=domVideo;if(face.on&&v.videoWidth){const sc=Math.max(W/v.videoWidth,H/v.videoHeight),dw=v.videoWidth*sc,dh=v.videoHeight*sc;g.save();g.translate(cv.width,0);g.scale(-sc0,sc0);g.drawImage(v,(W-dw)/2,(H-dh)/2,dw,dh);g.restore()}
  if(face.on&&face.bg&&bgCv.width)g.drawImage(bgCv,0,0,cv.width,cv.height);
  if(face.on&&face.kind==='face'&&face.mask&&maskCv.width)g.drawImage(maskCv,0,0,cv.width,cv.height);
  const hid=selRing.visible;selRing.visible=false;renderer.render(scene,camera);g.drawImage(canvas,0,0,cv.width,cv.height);selRing.visible=hid;
  beads.filter(b=>b.photo&&b.photo.style.display!=='none'&&b.photo.complete&&b.photo.naturalWidth).sort((a,b)=>Number(a.photo.style.zIndex)-Number(b.photo.style.zIndex)).forEach(b=>{
    const e=b.photo,w=parseFloat(e.style.width),h=parseFloat(e.style.height),x=parseFloat(e.style.left),y=parseFloat(e.style.top),ar=e.naturalWidth/e.naturalHeight;let dw=w,dh=h;if(ar>w/h)dh=w/ar;else dw=h*ar;
    if(isFinite(x+y+dw+dh))g.drawImage(e,(x-dw/2)*sc0,(y-dh/2)*sc0,dw*sc0,dh*sc0)});
  return cv}
/* ------------------------------------------------ LEGO: 사람 분리(배경 제거) → 배경을 레고 시티/레고 모자이크로, 나는 레고 스터드 캐릭터로 */
const SEG_MODEL='https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter/float16/latest/selfie_segmenter.tflite';
const BGS=['끄기','레고'];
const LEGO_PAL=[[242,242,242],[27,42,52],[163,162,164],[109,110,92],[208,16,18],[254,138,24],[242,205,55],[35,120,65],[0,85,191],[228,205,158],[204,142,104],[241,187,154]];
const segCv=document.createElement('canvas'),lg={c:document.createElement('canvas'),city:null,img:null};
const bgCv=document.createElement('canvas');bgCv.className='local-face-bg';bgCv.style.zIndex='1';$('stage').prepend(bgCv);
const needSeg=()=>face.on&&(face.bg||(face.kind==='face'&&MASKS[face.mask]&&MASKS[face.mask].lego));
async function makeSegmenter(){
  const mod=await import(MP+'/vision_bundle.mjs'),files=await mod.FilesetResolver.forVisionTasks(MP+'/wasm');
  const opt=d=>({baseOptions:{modelAssetPath:SEG_MODEL,delegate:d},runningMode:'VIDEO',outputConfidenceMasks:true,outputCategoryMask:false});
  try{return await mod.ImageSegmenter.createFromOptions(files,opt('GPU'))}catch{return await mod.ImageSegmenter.createFromOptions(files,opt('CPU'))}}
function ensureSeg(){
  if(face.seg||face.segLoading)return;face.segLoading=true;$('hint').textContent='배경 인식 모델을 불러오는 중…';
  makeSegmenter().then(sg=>{face.seg=sg;face.segLoading=false;if(face.on)$('hint').textContent=HINT[face.kind]})
    .catch(()=>{face.segLoading=false;face.bg=0;if(MASKS[face.mask]&&MASKS[face.mask].lego)face.mask=0;notify('배경 인식 모델을 불러오지 못했어 · 인터넷 연결을 확인해줘');buildWearBar()})}
function segStep(now){
  if(!face.seg)return;
  try{face.seg.segmentForVideo(domVideo,now,res=>{
    const ms=res.confidenceMasks;if(!ms||!ms.length)return;
    let best=null,bc=-1;
    ms.forEach(m=>{const a=m.getAsFloat32Array(),w=m.width,h=m.height;let sum=0,n=0;for(let y=Math.floor(h*.35);y<Math.floor(h*.65);y+=2)for(let x=Math.floor(w*.35);x<Math.floor(w*.65);x+=2){sum+=a[y*w+x];n++}const c=n?sum/n:0;if(c>bc){bc=c;best={a,w,h}}});
    let {a,w,h}=best,inv=false;
    if(ms.length===1){let e=0,n=0;for(let x=0;x<w;x+=4){e+=a[x]+a[(h-1)*w+x];n+=2}for(let y=0;y<h;y+=4){e+=a[y*w]+a[y*w+w-1];n+=2}inv=bc<e/n}   // 마스크 하나짜리 모델: 가운데가 더 어두우면 사람/배경이 뒤집힌 것
    if(segCv.width!==w||segCv.height!==h){segCv.width=w;segCv.height=h;face.segA=new Uint8Array(w*h);face.segW=w;face.segH=h;lg.img=null}
    const q=segCv.getContext('2d');if(!lg.img)lg.img=q.createImageData(w,h);const d=lg.img.data;
    for(let i=0;i<w*h;i++){let v=inv?1-a[i]:a[i];v=Math.max(0,Math.min(1,(v-.3)/.4));v=v*v*(3-2*v);const al=Math.round(v*255);face.segA[i]=al;d[i*4+3]=al}
    q.putImageData(lg.img,0,0)})}catch{}}
const segReady=()=>!!(face.seg&&face.segA);
function personAlpha(x,y){const m=face.map;if(!face.segA||!m.dw)return 0;const u=1-(x-m.ox)/m.dw,v=(y-m.oy)/m.dh;if(u<0||u>=1||v<0||v>=1)return 0;return face.segA[Math.floor(v*face.segH)*face.segW+Math.floor(u*face.segW)]/255}
function blitPerson(g,W){const m=face.map;g.save();g.translate(W,0);g.scale(-1,1);g.imageSmoothingEnabled=true;g.drawImage(segCv,m.ox,m.oy,m.dw,m.dh);g.restore()}
/* 카메라에 보이는 장소(가구·벽·소품 전부)를 그대로 레고 브릭으로 — 같은 색이 이어지면 긴 브릭 하나로 합쳐서 "레고로 지은" 느낌을 낸다 */
const MOSAIC={bg:{},person:{}};
function drawMosaic(g,W,H,c,keep,st,maxRun){
  const v=domVideo;if(!v.videoWidth)return;const sw=Math.ceil(W/c),sh=Math.ceil(H/c);
  if(lg.c.width!==sw||lg.c.height!==sh){lg.c.width=sw;lg.c.height=sh}
  const q=lg.c.getContext('2d',{willReadFrequently:true}),sc=Math.max(sw/v.videoWidth,sh/v.videoHeight),dw=v.videoWidth*sc,dh=v.videoHeight*sc;
  q.setTransform(-1,0,0,1,sw,0);q.drawImage(v,(sw-dw)/2,(sh-dh)/2,dw,dh);q.setTransform(1,0,0,1,0,0);
  const a=q.getImageData(0,0,sw,sh).data,N=sw*sh;
  if(!st.rgb||st.rgb.length!==N*3){st.rgb=new Float32Array(N*3);st.idx=new Int16Array(N).fill(-1);st.first=true}
  const f=st.first?1:.35;   // 프레임마다 색이 깜빡이지 않게 이전 프레임과 섞고, 색이 확실히 달라질 때만 레고 색을 바꾼다
  for(let n=0;n<N;n++){let r=a[n*4],gg=a[n*4+1],b=a[n*4+2];const L=.299*r+.587*gg+.114*b;r=L+(r-L)*1.4;gg=L+(gg-L)*1.4;b=L+(b-L)*1.4;
    const o=n*3;st.rgb[o]+=(r-st.rgb[o])*f;st.rgb[o+1]+=(gg-st.rgb[o+1])*f;st.rgb[o+2]+=(b-st.rgb[o+2])*f;r=st.rgb[o];gg=st.rgb[o+1];b=st.rgb[o+2];
    let bi=0,bd=1e9;for(let p=0;p<LEGO_PAL.length;p++){const Q=LEGO_PAL[p],dd=(r-Q[0])**2+(gg-Q[1])**2+(b-Q[2])**2;if(dd<bd){bd=dd;bi=p}}
    const pv=st.idx[n];if(pv>=0&&pv!==bi){const Q=LEGO_PAL[pv];if((r-Q[0])**2+(gg-Q[1])**2+(b-Q[2])**2<bd*1.35+400)bi=pv}st.idx[n]=bi}
  st.first=false;
  const rad=c*.34,inK=(i,j)=>!keep||keep((i+.5)*c,(j+.5)*c);
  for(let j=0;j<sh;j++){const run=1+((j*7)%maxRun);   // 줄마다 브릭 길이를 다르게 해서 벽돌 쌓기처럼
    for(let i=0;i<sw;){const idx=st.idx[j*sw+i],k0=inK(i,j);let len=1;while(len<run&&i+len<sw&&st.idx[j*sw+i+len]===idx&&inK(i+len,j)===k0)len++;
      if(k0){const Q=LEGO_PAL[idx],x=i*c,y=j*c,w=len*c;
        g.fillStyle=`rgb(${Q[0]},${Q[1]},${Q[2]})`;g.fillRect(x,y,w+.6,c+.6);
        g.fillStyle='rgba(255,255,255,.22)';g.fillRect(x,y,w,1.5);g.fillStyle='rgba(0,0,0,.24)';g.fillRect(x,y+c-2,w,2);   // 위는 밝게, 아래는 어둡게 → 입체감
        g.strokeStyle='rgba(0,0,0,.3)';g.lineWidth=1;g.strokeRect(x+.5,y+.5,w-1,c-1);
        const lite=`rgb(${Math.min(255,Q[0]+28)},${Math.min(255,Q[1]+28)},${Math.min(255,Q[2]+28)})`;
        for(let k=0;k<len;k++){const cx=x+k*c+c/2,cy=y+c/2;g.fillStyle='rgba(0,0,0,.28)';g.beginPath();g.arc(cx+c*.04,cy+c*.07,rad,0,7);g.fill();g.fillStyle=lite;g.beginPath();g.arc(cx,cy,rad,0,7);g.fill();g.fillStyle='rgba(255,255,255,.4)';g.beginPath();g.arc(cx-rad*.3,cy-rad*.32,rad*.38,0,7);g.fill()}}
      i+=len}}}
function drawLegoPerson(g,W,H,P){
  if(!segReady())return;const fw=Math.hypot(P(234).x-P(454).x,P(234).y-P(454).y)||90;
  drawMosaic(g,W,H,Math.max(6,Math.round(fw/15)),(x,y)=>personAlpha(x,y)>.5,MOSAIC.person,2)}   // 얼굴 폭이 스터드 15개쯤 → 이목구비가 남는다
function drawBg(W,H){
  const s=Math.min(2,devicePixelRatio||1);if(bgCv.width!==Math.round(W*s)||bgCv.height!==Math.round(H*s)){bgCv.width=Math.round(W*s);bgCv.height=Math.round(H*s)}
  const g=bgCv.getContext('2d');g.setTransform(s,0,0,s,0,0);g.clearRect(0,0,W,H);
  if(!face.on||!face.bg||!segReady())return;
  drawMosaic(g,W,H,Math.max(6,Math.round(W/60)),null,MOSAIC.bg,4);   // 지금 있는 장소를 레고로
  g.globalCompositeOperation='destination-out';blitPerson(g,W);g.globalCompositeOperation='source-over'}
const photoName=()=>{const d=new Date(),z=n=>String(n).padStart(2,'0');return`oddbeads-${S.product}-${d.getFullYear()}${z(d.getMonth()+1)}${z(d.getDate())}-${z(d.getHours())}${z(d.getMinutes())}${z(d.getSeconds())}.png`};
function downloadBlob(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
const EMBED=/[?&]embed=/.test(location.search);
function bridgeDB(){return new Promise((res,rej)=>{try{const r=indexedDB.open('oddbeads-bridge',1);r.onupgradeneeded=()=>r.result.createObjectStore('tryon',{keyPath:'id'});r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}catch(e){rej(e)}})}
async function putTryon(item){const db=await bridgeDB();await new Promise((res,rej)=>{const t=db.transaction('tryon','readwrite'),st=t.objectStore('tryon');st.put(item);const q=st.getAll();q.onsuccess=()=>{const all=q.result.sort((x,y)=>y.at-x.at);all.slice(20).forEach(o=>st.delete(o.id))};t.oncomplete=res;t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error)})}
async function stashTryon(){let item;try{const c=photoCanvas(),w=520,h=Math.round(c.height*w/c.width),t=document.createElement('canvas');t.width=w;t.height=h;t.getContext('2d').drawImage(c,0,0,w,h);item={id:'t'+Date.now().toString(36),src:t.toDataURL('image/jpeg',.8),product:S.product,at:Date.now(),ids:cur().filter(x=>x!=null)}}catch(e){return{ok:false,why:'사진을 만들지 못했어('+(e&&e.name||'오류')+')'}}
  try{await putTryon(item)}catch(e){try{let list=[];try{const a=JSON.parse(localStorage.getItem(TRYON_KEY)||'[]');if(Array.isArray(a))list=a}catch{}list.push(item);localStorage.setItem(TRYON_KEY,JSON.stringify(list.slice(-4)))}catch(e2){return{ok:false,why:'브라우저 저장소를 쓸 수 없어('+(e2&&e2.name||'오류')+')'}}}
  try{parent!==window&&parent.postMessage({type:'oddbeads-tryon',id:item.id},'*')}catch{}return{ok:true,id:item.id}}
function savePhoto(){try{const kp=stashTryon();photoCanvas().toBlob(async blob=>{if(!blob){notify('사진을 저장할 수 없어');return}const r=await kp;if(!EMBED)downloadBlob(blob,photoName());notify(r.ok?(EMBED?'전시관으로 보냈어':'사진을 저장했어 · 광장 전시관에서도 바로 걸 수 있어'):'사진은 저장했지만 광장용 저장은 못 했어 · '+r.why)},'image/png')}catch{notify('이 주소에서는 저장이 막혀 있어 · 사이트 주소(https)로 열어서 저장해줘')}}
function sharePhoto(){try{photoCanvas().toBlob(async blob=>{if(!blob){notify('사진을 만들 수 없어');return}const name=photoName(),file=new File([blob],name,{type:'image/png'});
    if(navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file],title:'ODD BEADS',text:'내가 만든 ODD BEADS 조합 ✦'})}catch(e){if(e&&e.name!=='AbortError')notify('공유하지 못했어 · 사진 저장을 눌러 직접 올려줘')}}
    else{downloadBlob(blob,name);notify('이 브라우저는 바로 공유가 안 돼서 사진으로 저장했어 · 저장된 사진을 공유해줘')}},'image/png')}
  catch{notify('이 주소에서는 공유가 막혀 있어 · 사이트 주소(https)로 열어서 해줘')}}
addEventListener('pagehide',()=>{if(face.on)stopFace(true)});

/* ------------------------------------------------ layouts (piece space, cm) */
function benchLayout(){const n=cap(),Rr=Rad();return Array.from({length:n},(_,i)=>{const a=-Math.PI/2+i/n*Math.PI*2;return new T.Vector3(Math.cos(a)*Rr,0,Math.sin(a)*Rr)})}
function necklaceLayout(){
 const n=cap(),L=S.size.necklace,c=CH[S.char],rb=S.mm.necklace/20;
 // Calibrated to the actual portrait's neck sides and collarbone, not an unbounded drop solver.
 const stretch=Math.max(0,Math.min(1,(L-35)/10));
 const rx=c.nr + .05 + stretch*.45 + rb*.25;
 const rz=c.nr*.66+rb*.2;
 const drop=S.char==='f'?3+stretch*2:2.2+stretch*1.8;
 const P=a=>{const s=Math.sin(a);return new T.Vector3(rx*Math.cos(a),s>=0?-drop*Math.pow(s,.82):.35*(-s),rz*s)};
 // Equal-distance bead placement along the fitted curve.
 const table=[[0,-Math.PI/2]];let distance=0,prev=P(-Math.PI/2);
 for(let i=1;i<=720;i++){const angle=-Math.PI/2+i/720*Math.PI*2,next=P(angle);distance+=prev.distanceTo(next);table.push([distance,angle]);prev=next}
 return Array.from({length:n},(_,i)=>{const target=((i/n+.5)%1)*distance;let j=1;while(j<table.length-1&&table[j][0]<target)j++;const d=table[j][0]-table[j-1][0],t=d?(target-table[j-1][0])/d:0;return P(table[j-1][1]+(table[j][1]-table[j-1][1])*t)})
}
const wearAnchor=()=>S.product==='necklace'?neckRoot:handRoot;
function layoutTarget(){return (S.mode==='wear'&&S.product==='necklace')?necklaceLayout():benchLayout()}
const _r=new T.Object3D(),_off=new T.Matrix4(),_p=new T.Vector3(),_q=new T.Quaternion(),_s=new T.Vector3();_r.matrixAutoUpdate=false;
function anchorXf(){if(S.mode!=='wear'){_p.set(0,0,0);_q.identity();return{p:_p,q:_q}}
  if(S.product==='necklace')_r.matrixWorld.copy(neckRoot.matrixWorld);
  else if(face.on)_r.matrixWorld.compose(trkP,trkQ,ONE3);
  else{_off.makeTranslation(S.product==='ring'?RING_X:0,S.product==='ring'?RING_Y:.9,0);_r.matrixWorld.multiplyMatrices(handRoot.matrixWorld,_off)}
  _r.matrixWorld.decompose(_p,_q,_s);return{p:_p,q:_q}}
function retarget(animate=true,dur=.9){const lay=layoutTarget();beads.forEach((b,i)=>{b.from.copy(b.pos);b.to.copy(lay[i]||b.pos)});
  trans.fromXf.p.copy(pieceRoot.position);trans.fromXf.q.copy(pieceRoot.quaternion);trans.k=animate?0:1;trans.dur=dur;threadDirty=true}

/* ------------------------------------------------ camera rig */
const cam={t:new T.Vector3(),yaw:0,pitch:1.12,dist:30},goal={t:new T.Vector3(),yaw:0,pitch:1.12,dist:30};let zoom=1,lastTouch=0;
function aspect(){const e=$('stage');return Math.max(.4,e.clientWidth/Math.max(1,e.clientHeight))}
const tanH=Math.tan(15*Math.PI/180);
function fitR(r){return r*1.28/(tanH*Math.min(1,aspect()))}
function setGoals(snap){const p=S.product,w=S.mode==='wear';
  if(!w){goal.t.set(0,0,0);goal.pitch=Math.max(.5,Math.min(1.35,goal.pitch>.4?goal.pitch:1.12));goal.dist=fitR(Rad(p)+1.4+S.mm[p]/20)/zoom}
  else if(p==='necklace'){if(!face.on){goal.t.set(0,4,0);goal.yaw=0;goal.pitch=0;goal.dist=Math.max(44/2/tanH,54/2/(tanH*aspect()))/zoom}}
  else if(p==='bracelet'){if(!face.on){goal.t.set(0,2.6,0);goal.yaw=.45;goal.pitch=.32;goal.dist=Math.max(15,(Rad(p)*2+5)/ (tanH*Math.min(1,aspect())))/zoom*1.05}}
  else{if(!face.on){goal.t.set(RING_X,RING_Y,0);goal.yaw=.4;goal.pitch=.34;goal.dist=Math.max(10,(Rad(p)*2+4)/(tanH*Math.min(1,aspect())))/zoom}}
  if(snap){cam.t.copy(goal.t);cam.yaw=goal.yaw;cam.pitch=goal.pitch;cam.dist=goal.dist}}
function placeCam(){const cp=Math.cos(cam.pitch);camera.position.set(cam.t.x+Math.sin(cam.yaw)*cp*cam.dist,cam.t.y+Math.sin(cam.pitch)*cam.dist,cam.t.z+Math.cos(cam.yaw)*cp*cam.dist);camera.lookAt(cam.t)}

/* ------------------------------------------------ visibility per mode */
function applyMode(animate=true){const w=S.mode==='wear',p=S.product;
  benchGroup.visible=!w;wearRoot.visible=w&&p==='necklace';handRoot.visible=w&&p!=='necklace'&&!face.on;$('stage').dataset.mode=S.mode;
  document.querySelectorAll('#mode-seg button').forEach(b=>b.classList.toggle('on',b.dataset.mode===S.mode));
  $('wear-bar').hidden=!w;$('hint').textContent=w?(p==='necklace'?'마우스를 움직이면 캐릭터가 살짝 따라 돌아 · 비즈를 누르면 그 자리를 바꿀 수 있어':'드래그해서 손을 돌려봐 · 비즈를 누르면 그 자리를 바꿀 수 있어'):'';
  if(!w&&face.on)stopFace(true);if(face.on&&face.kind!==kindOf())retrack();if(w&&p==='necklace'&&!face.on)loadChar();if(w&&p!=='necklace')fitHand();buildWearBar();if(face.on)$('hint').textContent=face.lms[face.kind]?HINT[face.kind]:'인식 모델을 불러오는 중…';setGoals(!animate);retarget(animate)}
function buildWearBar(){const k=kindOf();
  $('char-seg').innerHTML=`<button data-face="toggle" class="${face.on?'on':''}" ${face.busy?'disabled':''}>${face.busy?'준비 중…':face.on?'카메라 끄기':k==='face'?'내 얼굴로 착용 ↗':'내 손으로 착용 ↗'}</button>`+(face.on&&k==='face'?`<button data-face="up" aria-label="목걸이 위로">▲ 올리기</button><button data-face="down" aria-label="목걸이 아래로">▼ 내리기</button><button data-face="mask" class="${face.mask?'on':''}">가면: ${face.mask?MASKS[face.mask].name:'끄기'}</button>`:'')+(face.on?`<button data-face="bg" class="${face.bg?'on':''}">배경: ${BGS[face.bg]}</button>`:'')+(true?`${EMBED?'<button data-face="plaza" class="on">📷 찰칵 · 전시관에 올리기</button>':''}<button data-face="save">📷 사진 저장 ↗</button>${EMBED?'':'<button data-face="plaza">광장 전시관에 올리기 ↗</button>'}<button data-face="share">공유 ↗</button>`:'');
  $('stage').dataset.mask=face.on&&k==='face'&&face.mask?'on':'';$('stage').dataset.bg=face.on&&face.bg?'on':'';
  const vs=$('view-seg');if(face.on&&S.product==='ring'){vs.innerHTML=FINGERS.map((n,i)=>`<button data-finger="${i}" class="${face.finger===i?'on':''}" aria-label="${n}손가락에 끼우기">${i+1} ${n}</button>`).join('');vs.hidden=false}else{vs.innerHTML='';vs.hidden=true}}

/* ------------------------------------------------ editing */
function setSlot(i,id,delay=0){const a=all();if(i<0||i>=cap())return;a[i]=id;syncBeads();popBead(i,delay);threadDirty=true}
function firstWhite(from=0){const a=cur();for(let k=0;k<a.length;k++){const j=(from+k)%a.length;if(a[j]==null)return j}return -1}
function select(i){S.sel=i;refreshUI()}
function placeFromTray(id,rect){const n=cap();let i=S.sel>=0&&S.sel<n?S.sel:firstWhite(0);
  if(i<0){notify('모든 자리가 채워졌어 · 바꾸고 싶은 자리를 먼저 눌러줘');return}
  checkpoint();setSlot(i,id,0);const nx=firstWhite(i+1);S.sel=nx>=0?nx:i;refreshUI()}
function flyTo(id,rect,i,dur){const img=document.createElement('img');img.className='fly';img.src=`assets/cutouts/${id}.png`;const sx=rect.left+rect.width/2,sy=rect.top+rect.height/2;img.style.left=(sx-22)+'px';img.style.top=(sy-22)+'px';document.body.appendChild(img);
  const q=screenOf(i);const dx=q.x-sx,dy=q.y-sy;img.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:`translate(${dx*.5}px,${dy*.5-70}px) scale(1.25)`,opacity:1,offset:.55},{transform:`translate(${dx}px,${dy}px) scale(.75)`,opacity:.9}],{duration:dur,easing:'cubic-bezier(.25,.6,.25,1)'}).onfinish=()=>img.remove()}
function clearSlot(i){if(i<0||i>=cap()||all()[i]==null)return;checkpoint();setSlot(i,null);refreshUI()}
function mutate(fn){checkpoint();fn(all());syncBeads();threadDirty=true;refreshUI()}
function currentPool(){const l=filtered();return l.length?l:catalog}
const tools={
 shuffle(){const pool=currentPool(),n=cap();mutate(a=>{const hasW=a.slice(0,n).some(x=>x==null);for(let i=0;i<n;i++)if(!hasW||a[i]==null){a[i]=pool[Math.random()*pool.length|0].id;popBead(i,i*38)}})},
 repeat(){const a=all(),n=cap();let k=0;while(k<n&&a[k]!=null)k++;if(!k)return notify('첫 자리부터 비즈를 몇 개 끼워두면 그 패턴을 반복해줄게');if(k>=n)return notify('이미 모든 자리가 채워져 있어');mutate(x=>{for(let i=k;i<n;i++){x[i]=x[i%k];popBead(i,(i-k)*30)}})},
 mirror(){const n=cap();if(all().slice(0,n).every(x=>x==null))return notify('먼저 비즈를 몇 개 끼워줘');mutate(a=>{for(let i=1;i<=Math.floor((n-1)/2);i++){const j=n-i;if(a[i]!=null){a[j]=a[i];popBead(j,i*30)}else if(a[j]!=null){a[i]=a[j];popBead(i,i*30)}}})},
 rotate(d){const n=cap();if(all().slice(0,n).every(x=>x==null))return;checkpoint();const a=all(),old=a.slice(0,n);for(let i=0;i<n;i++)a[i]=old[(i-d+n)%n];if(S.sel>=0)S.sel=(S.sel+d+n)%n;syncBeads();
  const lay=layoutTarget();beads.forEach((b,i)=>{b.from.copy(beads[(i-d+n)%n].to);b.to.copy(lay[i])});trans.k=0;trans.dur=.38;trans.fromXf.p.copy(pieceRoot.position);trans.fromXf.q.copy(pieceRoot.quaternion);threadDirty=true;refreshUI()},
 undo(){const h=S.hist[S.product];if(!h.length)return;S.slots[S.product]=h.pop();syncBeads();threadDirty=true;refreshUI()},
 clear(){if(cur().every(x=>x==null))return;mutate(a=>{for(let i=0;i<a.length;i++)a[i]=null})},
 swap(d){const n=cap(),i=S.sel,j=i+d;if(i<0||j<0||j>=n)return;checkpoint();const a=all();[a[i],a[j]]=[a[j],a[i]];S.sel=j;syncBeads();popBead(i);popBead(j);threadDirty=true;refreshUI()}
};

/* ------------------------------------------------ UI refresh */
function chipImg(id){return id==null?whiteURL[0]:`assets/cutouts/${id}.png`}
function refreshUI(){const p=S.product,n=cap(),ids=cur();if(S.sel>=n)S.sel=n-1;
  $('counter').textContent=`${ids.filter(x=>x!=null).length} / ${n}`;$('fit-status').innerHTML=`<b>${p.toUpperCase()}</b> / ${p==='ring'?S.size.ring+'호':S.size[p]+'cm'} · 최대 ${p==='ring'?'24호':P[p].max+'cm'} · ${ids.filter(x=>x!=null).length} / ${n}개`;
  document.querySelector('.selection-box .label').textContent=ids.some(x=>x!=null)?'MY STRAND / 순서대로':'아직 비어 있는 너의 조합';
  $('count').textContent=`${n}개 자리 · 흰 비즈 ${ids.filter(x=>x==null).length}개 · 바꾼 비즈 ${ids.filter(x=>x!=null).length}개`;
  const sw=ids.filter(x=>x!=null),sum=sw.reduce((s,id)=>s+(beadUnitPrices[byId.get(id)?.cat]||0),0);
  $('base-label').textContent=P[p].name+' 기본가';$('base-price').textContent=won(P[p].base);$('swapped').textContent=sw.length+'개';$('bead-total').textContent=won(sum);$('total').textContent=won(P[p].base+sum);
  const b=ids[S.sel]!=null?byId.get(ids[S.sel]):null;$('slot-no').textContent=S.sel>=0?`${S.sel+1} / ${n}`:'—';$('slot-name').textContent=S.sel<0?'자리를 골라봐':ids[S.sel]==null?'기본 흰 비즈':`${b.color} ${b.name}${b.meaning?' · '+b.meaning:''}`;
  $('s-clear').disabled=!(S.sel>=0&&ids[S.sel]!=null);$('s-prev').disabled=S.sel<=0;$('s-next').disabled=S.sel<0||S.sel>=n-1;$('t-undo').disabled=!S.hist[p].length;$('t-clear').disabled=!sw.length;
  $('strip').innerHTML=ids.map((id,i)=>`<button class="chip ${id==null?'w':''} ${S.sel===i?'sel':''}" data-slot="${i}" role="option" aria-selected="${S.sel===i}" aria-label="${i+1}번째 ${id==null?'흰 비즈':byId.get(id).color+' '+byId.get(id).name}"><img src="${chipImg(id)}" alt=""><i>${i+1}</i></button>`).join('');
  const sel=$('strip').querySelector('.sel');if(sel&&sel.scrollIntoView)sel.scrollIntoView({block:'nearest',inline:'center',behavior:reduce?'auto':'smooth'});
  document.querySelectorAll('#prod-seg button').forEach(x=>{x.classList.toggle('on',x.dataset.product===p)});
  try{document.querySelectorAll('.cart-count,#cart-count').forEach(e=>e.textContent=cartList().reduce((s,x)=>s+(x.quantity||1),0))}catch{}}
function syncSizeUI(){const p=S.product;$('ring-row').hidden=p!=='ring';$('size-row').hidden=p==='ring';
  if(p==='ring'){$('ring-size').value=S.size.ring;$('ring-out').textContent='Ø'+ringDia(S.size.ring).toFixed(1)}
  else{const s=$('size');s.min=P[p].min;s.max=P[p].max;s.step=P[p].step;s.value=S.size[p];$('size-label').textContent=p==='necklace'?'목걸이 길이':'팔찌 길이';$('size-out').textContent=S.size[p]+'cm'}
  $('mm').value=S.mm[p];$('mm-out').textContent=S.mm[p]+'mm'}
function relayout(animate){rebuildBeads();buildRuler();if(S.mode==='wear'&&S.product!=='necklace')fitHand();setGoals(false);retarget(animate,.5);refreshUI()}
function setProduct(p){if(p===S.product)return;S.product=p;S.sel=-1;syncSizeUI();applyMode(true);relayout(true)}

/* ------------------------------------------------ tray */
const swatchMap=swatches;
const PLAZA_KEY='oddbeads-neighborhood-v1',TRYON_KEY='oddbeads-tryon-v1';
function plazaOwned(){try{const s=JSON.parse(localStorage.getItem(PLAZA_KEY)||'null');return s&&Array.isArray(s.owned)?new Set(s.owned.filter(id=>byId.has(id))):null}catch{return null}}
let owned=plazaOwned(),ownedOnly=false;try{const v=localStorage.getItem('oddbeads-owned-only');ownedOnly=v==null?!!owned:v==='1'}catch{}
function ownedBar(){const el=$('plaza-bar');if(!el)return;
  if(!owned){el.innerHTML='<div><b>PLAZA BEADS</b><span>광장에서 비즈를 모으면 여기서 바로 쓸 수 있어</span></div><a class="pz-go" href="plaza.html">광장 가기 ↗</a>';return}
  el.innerHTML=`<div><b>PLAZA BEADS · ${owned.size} / ${catalog.length}</b><span>${ownedOnly?'광장에서 모은 비즈만 보고 있어':'전체 비즈를 보고 있어 · 광장 비즈에 표시가 붙어'}</span></div><button id="pz-toggle" class="pz-btn ${ownedOnly?'on':''}" aria-pressed="${ownedOnly}">${ownedOnly?'모은 비즈만 ✓':'모은 비즈만 보기'}</button><a class="pz-go" href="plaza.html">더 모으러 ↗</a>`;
  $('pz-toggle').onclick=()=>{ownedOnly=!ownedOnly;try{localStorage.setItem('oddbeads-owned-only',ownedOnly?'1':'0')}catch{}updateTray()}}
addEventListener('storage',e=>{if(e.key===PLAZA_KEY){owned=plazaOwned();updateTray()}});
addEventListener('pageshow',()=>{const o=plazaOwned();if(o&&(!owned||o.size!==owned.size)){owned=o;updateTray()}});
function filtered(){return catalog.filter(b=>(!(ownedOnly&&owned)||owned.has(b.id))&&(category==='전체'||b.cat===category)&&(!colors.size||colors.has(b.color))&&(!texture||b.texture===texture)&&(!query||`${b.name} ${b.color} ${b.texture} ${b.meaning}`.includes(query)))}
function controls(){const av=catalog.filter(b=>category==='전체'||b.cat===category);
  $('categories').innerHTML=cats.map(c=>`<button class="filter-button ${category===c?'on':''}" data-cat="${c}" aria-pressed="${category===c}">${c}${c==='전체'?'':' <small>'+catalog.filter(b=>b.cat===c).length+'</small>'}</button>`).join('');
  $('colors').innerHTML=Object.keys(swatchMap).filter(c=>av.some(b=>b.color===c)).map(c=>`<button class="color ${colors.has(c)?'on':''}" data-color="${c}" aria-pressed="${colors.has(c)}"><i class="swatch" style="background:${swatchMap[c]}"></i>${c} <small>${av.filter(b=>b.color===c).length}</small></button>`).join('');
  $('textures').innerHTML=['',...new Set(av.map(b=>b.texture))].map(t=>`<button class="filter-button ${texture===t?'on':''}" data-texture="${t}" aria-pressed="${texture===t}">${t||'전체 질감'}</button>`).join('')}
let page=1;const PER=18;
function results(keep){const l=filtered(),pages=Math.max(1,Math.ceil(l.length/PER));if(!keep)page=1;page=Math.min(page,pages);
  $('results').textContent=`${l.length}개의 조각 · ${page} / ${pages} 페이지`;
  $('grid').innerHTML=l.length?l.slice((page-1)*PER,page*PER).map(b=>`<button class="card" data-id="${b.id}" aria-label="${b.color} ${b.name} 끼우기"><div class="card-art">${owned&&owned.has(b.id)?'<i class="pz-tag">PLAZA</i>':''}<img src="assets/cutouts/${b.id}.png" alt="" loading="lazy" draggable="false"></div><div class="card-label"><b>${b.color}</b> ${b.name}<small>${b.texture}</small><em>개당 ${(beadUnitPrices[b.cat]||0).toLocaleString()}원</em></div></button>`).join(''):`<div class="empty-note">${ownedOnly&&owned?'조건에 맞는 광장 비즈가 없어 · 필터를 바꾸거나 <a href="plaza.html">광장에서 더 모아봐 ↗</a>':'조건에 맞는 비즈가 없어 · 필터를 초기화해봐'}</div>`;
  $('pagination').innerHTML=pages>1?`<button data-pg="${page-1}" ${page<=1?'disabled':''}>이전</button>`+Array.from({length:pages},(_,i)=>`<button data-pg="${i+1}" class="${i+1===page?'on':''}">${i+1}</button>`).join('')+`<button data-pg="${page+1}" ${page>=pages?'disabled':''}>다음</button>`:''}
$('pagination').onclick=e=>{const b=e.target.closest('[data-pg]');if(!b||b.disabled)return;page=Number(b.dataset.pg);results(true)};
function updateTray(){ownedBar();controls();results()}

/* ------------------------------------------------ pointer interaction */
const stage=$('stage'),canvas=$('gl');const ptr={x:-999,y:-999,in:false,nx:0,ny:0};let hoverI=-1,down=null,dragBead=null,suppressClick=false,idleAt=performance.now();
function ndc(e){const r=canvas.getBoundingClientRect();return{x:((e.clientX-r.left)/r.width)*2-1,y:-((e.clientY-r.top)/r.height)*2+1,px:e.clientX-r.left,py:e.clientY-r.top}}
function pick(e){if(!gl)return -1;const n=ndc(e);raycaster.setFromCamera({x:n.x,y:n.y},camera);const hits=raycaster.intersectObjects(beads.filter(b=>b.sp.visible).map(b=>b.sp),false);return hits.length?beads.findIndex(b=>b.sp===hits[0].object):-1}
function screenOf(i){const b=beads[i];const v=b.sp.getWorldPosition(tmpV2.clone()).project(camera);const r=canvas.getBoundingClientRect();return{x:r.left+(v.x+1)/2*r.width,y:r.top+(1-v.y)/2*r.height}}
function nearestSlot(cx,cy,maxPx=70){let best=-1,bd=maxPx;beads.forEach((b,i)=>{const s=screenOf(i),d=Math.hypot(s.x-cx,s.y-cy);if(d<bd){bd=d;best=i}});return best}
canvas.addEventListener('pointerdown',e=>{if(e.button!==0)return;canvas.setPointerCapture(e.pointerId);const i=pick(e);down={x:e.clientX,y:e.clientY,i,moved:false,yaw:goal.yaw,pitch:goal.pitch};idleAt=performance.now()});
canvas.addEventListener('pointermove',e=>{const n=ndc(e);ptr.x=n.px;ptr.y=n.py;ptr.in=true;ptr.nx=n.x;ptr.ny=n.y;
  if(down){const dx=e.clientX-down.x,dy=e.clientY-down.y;if(!down.moved&&Math.hypot(dx,dy)>5)down.moved=true;
    if(down.moved&&(S.mode==='bench'||S.product!=='necklace')){goal.yaw=down.yaw-dx*.0085;goal.pitch=Math.max(S.mode==='bench'?.35:-.2,Math.min(S.mode==='bench'?1.45:1.2,down.pitch+dy*.006));cam.yaw=goal.yaw;cam.pitch=goal.pitch;idleAt=performance.now()}}
  else{const i=pick(e);if(i!==hoverI){hoverI=i;canvas.style.cursor=i>=0?'pointer':'grab';showTip(i)}}});
canvas.addEventListener('pointerup',e=>{if(!down)return;const d=down;down=null;if(!d.moved){const i=pick(e);if(i>=0)select(i===S.sel?-1:i);else if(S.sel>=0)select(-1)}});
canvas.addEventListener('pointercancel',()=>{down=null});
canvas.addEventListener('pointerleave',()=>{ptr.in=false;hoverI=-1;showTip(-1)});
canvas.addEventListener('dblclick',e=>{const i=pick(e);if(i>=0)clearSlot(i);else{zoom=1;setGoals(false)}});
canvas.addEventListener('wheel',e=>{if(!(e.ctrlKey||e.metaKey))return;e.preventDefault();zoom=Math.max(.45,Math.min(3,zoom*(e.deltaY>0?.92:1.08)));setGoals(false)},{passive:false});
canvas.style.cursor='grab';
function showTip(i){const t=$('tip');if(i<0||dragBead){t.hidden=true;return}const id=cur()[i],b=id==null?null:byId.get(id);t.innerHTML=b?`${b.color} ${b.name}<small>${b.cat} · ${b.texture} · ${won(beadUnitPrices[b.cat]||0)}</small>`:`기본 흰 비즈<small>${i+1}번째 자리 · 기본가에 포함</small>`;t.hidden=false}
function placeTip(){if(hoverI<0||$('tip').hidden)return;const s=screenOf(hoverI),r=stage.getBoundingClientRect();const t=$('tip');t.style.left=(s.x-r.left)+'px';t.style.top=(s.y-r.top-beads[hoverI].sy*30)+'px'}
/* tray -> strand drag (mouse / pen); touch uses tap */
const ghost=$('ghost');
$('grid').addEventListener('pointerdown',e=>{const c=e.target.closest('.card');if(!c||e.pointerType==='touch'||e.button!==0)return;dragBead={id:c.dataset.id,x:e.clientX,y:e.clientY,on:false,el:c}});
addEventListener('pointermove',e=>{if(!dragBead)return;if(!dragBead.on){if(Math.hypot(e.clientX-dragBead.x,e.clientY-dragBead.y)<8)return;dragBead.on=true;ghost.innerHTML=`<img src="assets/cutouts/${dragBead.id}.png" alt="">`;ghost.hidden=false;document.body.style.userSelect='none';showTip(-1)}
  ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px';const r=stage.getBoundingClientRect(),inside=e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;
  const i=inside?nearestSlot(e.clientX,e.clientY):-1;if(i!==dragBead.hover){dragBead.hover=i;hoverI=i;if(i>=0){S.sel=i;refreshUI()}}});
addEventListener('pointerup',e=>{if(!dragBead)return;const d=dragBead;dragBead=null;document.body.style.userSelect='';ghost.hidden=true;if(!d.on)return;suppressClick=true;setTimeout(()=>suppressClick=false,0);
  const i=d.hover!=null&&d.hover>=0?d.hover:-1;hoverI=-1;if(i>=0){checkpoint();setSlot(i,d.id);const nx=firstWhite(i+1);S.sel=nx>=0?nx:i;refreshUI()}else notify('끼우고 싶은 자리 위에서 놓아줘')});
$('grid').addEventListener('click',e=>{if(suppressClick)return;const c=e.target.closest('.card');if(!c)return;placeFromTray(c.dataset.id,c.querySelector('.card-art').getBoundingClientRect())});

/* ------------------------------------------------ control wiring */
$('prod-seg').onclick=e=>{const b=e.target.closest('[data-product]');if(b)setProduct(b.dataset.product)};
$('mode-seg').onclick=e=>{const b=e.target.closest('[data-mode]');if(!b||b.dataset.mode===S.mode)return;S.mode=b.dataset.mode;applyMode(true);if(S.mode==='wear')notify(S.product==='necklace'?'목걸이를 걸어봤어 · "내 얼굴로 착용"을 누르면 카메라로 해볼 수 있어':S.product==='bracelet'?'팔찌를 손목에 걸어봤어':'반지를 손가락에 끼워봤어')};
$('char-seg').onclick=e=>{const b=e.target.closest('[data-face]');if(!b)return;const a=b.dataset.face;if(a==='up')nudgeNeck(-1);else if(a==='down')nudgeNeck(1);else if(a==='mask'){face.mask=(face.mask+1)%MASKS.length;if(needSeg())ensureSeg();buildWearBar();notify(face.mask?(MASKS[face.mask].glitch?'글리치 캐릭터로 바뀌었어':MASKS[face.mask].lego?'레고 캐릭터로 바뀌었어':'도트 가면 · '+MASKS[face.mask].name):'가면을 벗었어')}else if(a==='bg'){face.bg=(face.bg+1)%BGS.length;if(needSeg())ensureSeg();buildWearBar();notify(face.bg?'내가 있는 곳이 레고로 바뀌었어':'배경을 원래대로 돌렸어')}else if(a==='plaza'){stashTryon().then(r=>notify(r.ok?(EMBED?'전시관으로 보냈어':'광장 전시관에 올렸어 · 광장 전시관 키오스크에서 바로 걸 수 있어'):'올리지 못했어 · '+r.why))}else if(a==='save')savePhoto();else if(a==='share')sharePhoto();else face.on?stopFace():startFace()};
$('view-seg').onclick=e=>{const b=e.target.closest('[data-finger]');if(!b)return;face.finger=Number(b.dataset.finger);face.has=false;buildWearBar();notify(FINGERS[face.finger]+'손가락에 끼워봤어')};
$('zoom-in').onclick=()=>{zoom=Math.min(3,zoom*1.2);setGoals(false)};$('zoom-out').onclick=()=>{zoom=Math.max(.45,zoom/1.2);setGoals(false)};
function sizeChanged(){const n0=beads.length;syncSizeUI();buildRuler();if(cap()!==n0)relayout(false);else{if(S.mode==='wear'&&S.product!=='necklace')fitHand();syncBeads(true);setGoals(false);retarget(false);refreshUI()}}
$('size').oninput=e=>{S.size[S.product]=Number(e.target.value);sizeChanged()};
$('mm').oninput=e=>{S.mm[S.product]=Number(e.target.value);sizeChanged()};
$('ring-size').innerHTML=Array.from({length:19},(_,i)=>`<option value="${i+6}">${i+6}호 · Ø${ringDia(i+6).toFixed(1)}mm</option>`).join('');
$('ring-size').onchange=e=>{S.size.ring=Number(e.target.value);sizeChanged()};
$('t-shuffle').onclick=tools.shuffle;$('t-repeat').onclick=tools.repeat;$('t-mirror').onclick=tools.mirror;$('t-rotL').onclick=()=>tools.rotate(-1);$('t-rotR').onclick=()=>tools.rotate(1);$('t-undo').onclick=tools.undo;$('t-clear').onclick=tools.clear;
$('s-prev').onclick=()=>tools.swap(-1);$('s-next').onclick=()=>tools.swap(1);$('s-clear').onclick=()=>clearSlot(S.sel);
$('strip').onclick=e=>{const c=e.target.closest('[data-slot]');if(c)select(Number(c.dataset.slot))};
$('categories').onclick=e=>{const b=e.target.closest('[data-cat]');if(!b)return;category=b.dataset.cat;colors.clear();texture='';updateTray()};
$('colors').onclick=e=>{const b=e.target.closest('[data-color]');if(!b)return;const c=b.dataset.color;colors.has(c)?colors.delete(c):colors.add(c);updateTray()};
$('textures').onclick=e=>{const b=e.target.closest('[data-texture]');if(!b)return;texture=b.dataset.texture;updateTray()};
$('reset').onclick=()=>{colors.clear();texture='';query='';$('search').value='';updateTray()};
$('search').oninput=e=>{query=e.target.value.trim();results()};
addEventListener('keydown',e=>{if(/INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName||''))return;const n=cap();
  if(e.key==='ArrowRight'){select(Math.min(n-1,S.sel+1));e.preventDefault()}else if(e.key==='ArrowLeft'){select(Math.max(0,S.sel<0?0:S.sel-1));e.preventDefault()}
  else if((e.key==='Delete'||e.key==='Backspace')&&S.sel>=0){clearSlot(S.sel);e.preventDefault()}else if(e.key==='Escape')select(-1);else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){tools.undo();e.preventDefault()}});

/* ------------------------------------------------ cart / save */
function cartList(){try{const a=JSON.parse(localStorage.getItem('oddbeads-cart-v1')||'[]');return Array.isArray(a)?a:[]}catch{return[]}}
function addCart(go){const p=S.product,ids=cur(),sw=ids.filter(x=>x!=null);const total=sw.reduce((s,id)=>s+(beadUnitPrices[byId.get(id)?.cat]||0),0);const list=cartList();
  list.push({key:Date.now().toString(36)+Math.random().toString(36).slice(2,7),product:p,name:P[p].name,length:S.size[p],unit:p==='ring'?'호':'cm',beadMM:S.mm[p],basePrice:P[p].base,beadTotal:total,unitTotal:P[p].base+total,quantity:1,provisional:true,
    items:ids.map(id=>{if(id==null)return{id:'white',name:'기본 흰 비즈',color:'화이트·크림',category:'기본 비즈',unitPrice:0,image:''};const b=byId.get(id);return{id,name:b.name,color:b.color,category:b.cat,unitPrice:beadUnitPrices[b.cat],image:`assets/cutouts/${id}.png`}})});
  try{localStorage.setItem('oddbeads-cart-v1',JSON.stringify(list));refreshUI();if(go)location.href='checkout.html';else notify('커스텀 조합을 장바구니에 담았어')}catch{notify('장바구니를 저장할 공간이 부족해')}}
$('add-cart').onclick=()=>addCart(false);$('buy-now').onclick=()=>addCart(true);
$('save').onclick=()=>{try{localStorage.setItem('oddbeads-studio-v2',JSON.stringify({product:S.product,size:S.size,mm:S.mm,slots:S.slots}));notify('이 브라우저에 조합을 저장했어')}catch{notify('저장 공간을 사용할 수 없어')}};
$('load').onclick=()=>{try{const s=JSON.parse(localStorage.getItem('oddbeads-studio-v2')||'null');if(!s||!s.slots)return notify('아직 저장한 조합이 없어');
  ['necklace','bracelet','ring'].forEach(p=>{if(Array.isArray(s.slots[p]))S.slots[p]=s.slots[p].map(id=>byId.has(id)?id:null);if(s.size?.[p]!=null)S.size[p]=s.size[p];if(s.mm?.[p]!=null)S.mm[p]=s.mm[p]});
  S.product=P[s.product]?s.product:'necklace';S.sel=-1;syncSizeUI();applyMode(false);relayout(false);notify('저장한 조합을 불러왔어')}catch{notify('저장한 조합을 불러올 수 없어')}};
$('price-table').innerHTML='<table><thead><tr><th>비즈 카테고리</th><th>1개 기준 제안 단가</th></tr></thead><tbody>'+Object.entries(beadUnitPrices).map(([c,v])=>`<tr><td>${c}</td><td>${v.toLocaleString()}원 / 개</td></tr>`).join('')+'</tbody></table>';

/* ------------------------------------------------ resize + loop */
function resize(){const w=Math.max(1,stage.clientWidth),h=Math.max(1,stage.clientHeight);if(gl)renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();setGoals(false)}
new ResizeObserver(resize).observe(stage);
let last=performance.now(),tAll=0;const wearTilt={x:0,y:0};
function renderLocalPhotos(){
 const stage=$('stage'),w=stage.clientWidth,h=stage.clientHeight;
 scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);
 const wearing=S.mode==='wear'&&S.product==='necklace';domChar.style.display=wearing&&!face.on?'block':'none';
 if(wearing&&!face.on&&domChar.naturalWidth){const lo=charMesh.localToWorld(new T.Vector3(-.5,-.5,0)).project(camera),hi=charMesh.localToWorld(new T.Vector3(.5,.5,0)).project(camera);domChar.style.left=(lo.x+1)*.5*w+'px';domChar.style.top=(1-hi.y)*.5*h+'px';domChar.style.width=Math.abs(hi.x-lo.x)*.5*w+'px';domChar.style.height=Math.abs(hi.y-lo.y)*.5*h+'px'}
 beads.forEach(b=>{const id=cur()[b.i],img=b.photo;if(!img)return;const shown=id!=null&&b.sp.visible;img.style.display=shown?'block':'none';if(!shown)return;const src='assets/cutouts/'+id+'.png';if(img.dataset.src!==src){img.src=src;img.dataset.src=src}const world=b.sp.getWorldPosition(new T.Vector3());const dist=world.clone().applyMatrix4(camera.matrixWorldInverse);const screen=world.clone().project(camera);const pixels=h/(2*Math.tan(camera.fov*Math.PI/360)*Math.max(.1,-dist.z));img.style.left=(screen.x+1)*.5*w+'px';img.style.top=(1-screen.y)*.5*h+'px';img.style.width=b.sp.scale.x*pixels+'px';img.style.height=b.sp.scale.y*pixels+'px';img.style.zIndex=String(10+Math.round(1000/Math.max(.1,-dist.z)))});
}
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000);last=now;tAll+=dt;if(!gl||document.hidden)return;
  const r=stage.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;
  /* idle spin on the bench */
  if(S.mode==='bench'&&!down&&!reduce&&now-idleAt>3500&&hoverI<0&&S.sel<0&&!dragBead){goal.yaw+=dt*.09;cam.yaw=goal.yaw}
  if(face.on&&S.mode==='wear')trackFace(now,dt);
  const k=1-Math.exp(-dt*6);cam.t.lerp(goal.t,k);cam.dist+=(goal.dist-cam.dist)*k;if(S.mode==='wear'){cam.yaw+=(goal.yaw-cam.yaw)*k;cam.pitch+=(goal.pitch-cam.pitch)*k}else{cam.pitch+=(goal.pitch-cam.pitch)*k}placeCam();
  /* character parallax */
  const tx=ptr.in?ptr.ny*-.05:0,ty=ptr.in?ptr.nx*.2:0;wearTilt.x+=(tx-wearTilt.x)*k*.6;wearTilt.y+=(ty-wearTilt.y)*k*.6;if(face.on)wearRoot.rotation.set(0,0,0);else wearRoot.rotation.set(wearTilt.x,wearTilt.y,0);
  /* layout transition */
  let active=false;if(trans.k<1){trans.k=Math.min(1,trans.k+dt/trans.dur);active=true}const e=ease(trans.k);
  scene.updateMatrixWorld(true);const ax=anchorXf();pieceRoot.position.lerpVectors(trans.k<1?trans.fromXf.p:ax.p,ax.p,trans.k<1?e:1);pieceRoot.quaternion.copy(trans.k<1?trans.fromXf.q.clone().slerp(ax.q,e):ax.q);
  const invQ=pieceRoot.quaternion.clone().invert();const rv=new T.Vector3(),uv=new T.Vector3();camera.matrixWorld.extractBasis(rv,uv,tmpV);
  const bench=S.mode==='bench';
  beads.forEach((b,i)=>{if(trans.k<1){b.pos.lerpVectors(b.from,b.to,e);b.pos.y+=Math.sin(Math.PI*e)*(trans.dur>.5?1.6:0)}else b.pos.copy(b.to);
    /* cursor repel + spring */
    let moved=false;if(ptr.in&&!down&&trans.k>=1){b.sp.getWorldPosition(tmpV2);const s=tmpV3.copy(tmpV2).project(camera);const bx=(s.x+1)/2*canvas.clientWidth,by=(1-s.y)/2*canvas.clientHeight,dx=bx-ptr.x,dy=by-ptr.y,d=Math.hypot(dx,dy);
      if(d<95&&d>.1){const f=(1-d/95)*.22;const wv=rv.clone().multiplyScalar(dx/d*f).add(uv.clone().multiplyScalar(-dy/d*f)).applyQuaternion(invQ);b.off.add(wv.multiplyScalar(.6))}}
    b.off.multiplyScalar(.86);if(b.off.lengthSq()>1e-7){moved=true;if(b.off.length()>.7)b.off.setLength(.7)}else b.off.set(0,0,0);if(moved)threadDirty=true;
    const bob=bench&&!reduce?Math.sin(tAll*1.4+i*.5)*.035:0;b.sp.position.copy(b.pos).add(b.off);b.sp.position.y+=bob;
    /* pop + hover */
    let pf=1;if(b.pop<1){const tt=(now-b.popAt)/450;if(tt<0)pf=0;else{b.pop=Math.min(1,tt);pf=Math.max(0,backOut(b.pop))}}if(now<b.hideUntil)pf=0;
    b.hv+=(((hoverI===i)||(S.sel===i&&false)?1:0)-b.hv)*.25;const sc=pf*(1+b.hv*.14);b.sp.scale.set(b.sx*sc,b.sy*sc,1);b.sp.visible=sc>.01;
    if(S.mode==='wear'&&S.product==='necklace'){const occlusion=b.sp.getWorldPosition(new T.Vector3());b.sp.visible=b.sp.visible&&occlusion.z>-.08;}
    else if(S.mode==='wear'&&face.on){const wp=b.sp.getWorldPosition(new T.Vector3());b.sp.visible=b.sp.visible&&wp.z>trkP.z-.05}
    b.sh.visible=bench;if(bench){b.sh.position.set(b.sp.position.x,-.58,b.sp.position.z);b.sh.scale.set(b.sx*.55*sc,b.sx*.5*sc,1)}});
  if(S.sel>=0&&beads[S.sel]){const b=beads[S.sel];selRing.visible=true;selRing.position.copy(b.sp.position);const pu=1.55+Math.sin(tAll*4)*.05;selRing.scale.setScalar(Math.max(b.sx,b.sy)*pu*(b.sp.visible?1:0))}else selRing.visible=false;
  if(threadDirty||active){rebuildThread();threadDirty=false}
  placeTip();renderer.render(scene,camera);renderLocalPhotos()}

/* ------------------------------------------------ init */
function init(){
  const mat={glass:'도넛 유리',ceramic:'도자기',metal:'메탈릭'}[new URLSearchParams(location.search).get('material')];if(mat)category=mat;
  try{const pr=sessionStorage.getItem('oddbeads-emotion-product');if(pr&&P[pr]){S.product=pr;sessionStorage.removeItem('oddbeads-emotion-product')}}catch{}
  try{const inc=JSON.parse(sessionStorage.getItem('oddbeads-emotion-design')||'null');if(Array.isArray(inc)&&inc.every(id=>byId.has(id))){const a=all();inc.forEach((id,i)=>{if(i<cap())a[i]=id});sessionStorage.removeItem('oddbeads-emotion-design');setTimeout(()=>notify('감정 조합을 첫 자리부터 끼워뒀어'),600)}}catch{}
  try{const pd=JSON.parse(sessionStorage.getItem('oddbeads-plaza-design')||'null');if(pd&&Array.isArray(pd.ids)){const ids=pd.ids.filter(id=>byId.has(id));if(P[pd.product])S.product=pd.product;const a=all();ids.forEach((id,i)=>{if(i<cap())a[i]=id});sessionStorage.removeItem('oddbeads-plaza-design');setTimeout(()=>notify('광장 작품의 비즈를 첫 자리부터 끼워뒀어'),600)}}catch{}
  if(EMBED){document.body.classList.add('embed');try{const sv=JSON.parse(localStorage.getItem('oddbeads-studio-v2')||'null');if(sv&&sv.slots){['necklace','bracelet','ring'].forEach(p=>{if(Array.isArray(sv.slots[p]))S.slots[p]=sv.slots[p].map(id=>byId.has(id)?id:null);if(sv.size?.[p]!=null)S.size[p]=sv.size[p];if(sv.mm?.[p]!=null)S.mm[p]=sv.mm[p]});S.product=P[sv.product]?sv.product:'necklace'}}catch{}S.mode='wear';setTimeout(()=>{notify('저장해 둔 조합을 불러왔어 · 카메라를 켜는 중…');startFace()},700)}
  syncSizeUI();buildRuler();updateTray();if(gl){resize();rebuildBeads();applyMode(false);beads.forEach(b=>b.pos.copy(b.to));setGoals(true);requestAnimationFrame(frame)}else{refreshUI()}
  refreshUI()}
init();
window.__studio={stashTryon,S,face,beads:()=>beads,tools,placeFromTray,select,setProduct};
})();
