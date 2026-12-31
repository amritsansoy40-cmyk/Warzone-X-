import * as THREE from 'three';

const $ = (id) => document.getElementById(id);
const canvas = $('game-canvas');
const menu = $('main-menu'), hud = $('hud'), pauseScreen = $('pause-screen'), endScreen = $('end-screen');
const mapSelect = $('map-select');

const MAPS = {
  city: {name:'NEON DISTRICT', ground:0x555c55, fog:0x84908d, sky:0x899b9d, accent:0x9da895, building:0x555c5b, trim:0x252e30, light:0xdde5c5},
  desert: {name:'RED DUNE', ground:0x9d7950, fog:0xc4a47b, sky:0xd2b18a, accent:0xc39a62, building:0x92704d, trim:0x554332, light:0xffd7a0},
  snow: {name:'FROSTLINE', ground:0xc5d0d4, fog:0xbacbd4, sky:0x9eb7c6, accent:0xe3edf0, building:0x657681, trim:0x344550, light:0xe8f4ff}
};

const WEAPONS = [
  {name:'ASSAULT RIFLE',mag:30,reserve:120,damage:34,rate:145,reload:1250,range:90,spread:0.012},
  {name:'COMBAT PISTOL',mag:12,reserve:72,damage:28,rate:300,reload:950,range:55,spread:0.022},
  {name:'TACTICAL SNIPER',mag:5,reserve:30,damage:100,rate:720,reload:1600,range:150,spread:0.002}
];

let renderer, scene, camera, clock;
let worldGroup, player, playerVisual, firstPersonWeapon, enemies=[], enemyHitMeshes=[], props=[];
let activeMap='city', gameState='menu', cameraMode='first';
let yaw=0, pitch=0, health=100, armor=50, selectedWeapon=0, ammo=[], reserves=[], reloading=false, reloadTimer=0;
let lastShot=0, damageCooldown=0, jumpVelocity=0, onGround=true, kills=0, toastTimer=0, hitTimer=0;

const keys = Object.create(null);
const moveInput = {x:0,y:0};
const raycaster = new THREE.Raycaster();
const clockDelta = new THREE.Vector3();
const tmpV = new THREE.Vector3();

let joystickPointer=null, lookPointer=null, lookLast={x:0,y:0}, joyCenter={x:0,y:0};
let fireHeld=false, firePointer=null, muzzleFlash=null, muzzleTimer=0;

function init(){
  renderer = new THREE.WebGLRenderer({canvas, antialias:true, powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1, 1.6));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setClearColor(0x87918d, 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x81918d);
  scene.fog = new THREE.Fog(0x81918d, 45, 155);

  camera = new THREE.PerspectiveCamera(75, window.innerWidth/window.innerHeight, 0.08, 260);
  camera.rotation.order='YXZ';
  clock = new THREE.Clock();

  buildLighting();
  buildMap('city');
  camera.position.set(58,38,72);
  camera.lookAt(0,0,0);
  bindUI();

  window.addEventListener('resize', resize);
  document.addEventListener('keydown', onKeyDown);
  document.addEventListener('keyup', onKeyUp);

  canvas.addEventListener('click', ()=>{
    if(gameState==='playing' && !isCoarse()) canvas.requestPointerLock?.();
  });

  canvas.addEventListener('mousedown', e=>{
    if(e.button===0 && gameState==='playing'){
      fireHeld=true;
      tryFire();
    }
  });

  document.addEventListener('mouseup', e=>{
    if(e.button===0) fireHeld=false;
  });

  document.addEventListener('mousemove', onMouseMove);
  requestAnimationFrame(animate);
}

function buildLighting(){
  const hemi = new THREE.HemisphereLight(0xe5eee8,0x39443c,1.35);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xffe4b7,2.15);
  sun.position.set(-35,65,25);
  sun.castShadow=true;
  sun.shadow.mapSize.set(isCoarse()?768:1536);
  sun.shadow.camera.left=-100;
  sun.shadow.camera.right=100;
  sun.shadow.camera.top=100;
  sun.shadow.camera.bottom=-100;
  sun.shadow.bias=-0.0003;
  scene.add(sun);

  const fill = new THREE.DirectionalLight(0xb4d3df,.55);
  fill.position.set(45,20,-45);
  scene.add(fill);
}

function mat(color,roughness=.88,metalness=.04){
  return new THREE.MeshStandardMaterial({color,roughness,metalness});
}

function box(parent
