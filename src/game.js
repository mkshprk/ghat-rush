import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RGBELoader } from "three/addons/loaders/RGBELoader.js";
import { SSAOPass } from "three/addons/postprocessing/SSAOPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { Sky } from "three/addons/objects/Sky.js";

const $=s=>document.querySelector(s), canvas=$("#game");
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:"high-performance"});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
const scene=new THREE.Scene();scene.background=new THREE.Color("#9caeaa");scene.fog=new THREE.FogExp2("#a9bcb3",.009);
const sky=new Sky();sky.scale.setScalar(620);scene.add(sky);
const skyUniforms=sky.material.uniforms;skyUniforms.turbidity.value=7.2;skyUniforms.rayleigh.value=2.2;skyUniforms.mieCoefficient.value=.004;skyUniforms.mieDirectionalG.value=.82;
const skySun=new THREE.Vector3();

const camera=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,.1,700);camera.position.set(0,5,-10);
const composer=new EffectComposer(renderer);composer.addPass(new RenderPass(scene,camera));
const ssao=new SSAOPass(scene,camera,innerWidth,innerHeight);ssao.kernelRadius=14;ssao.minDistance=.005;ssao.maxDistance=.12;composer.addPass(ssao);
composer.addPass(new UnrealBloomPass(new THREE.Vector2(innerWidth,innerHeight),.42,.55,.88));composer.addPass(new OutputPass());
const hemi=new THREE.HemisphereLight(0xc7e5f4,0x293a22,1.65);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffd7a0,3.5);sun.position.set(-90,130,-50);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-100;sun.shadow.camera.right=100;sun.shadow.camera.top=100;sun.shadow.camera.bottom=-100;sun.shadow.bias=-.0002;scene.add(sun);
const fill=new THREE.DirectionalLight(0x8fc6e8,.75);fill.position.set(100,40,70);scene.add(fill);
function syncAtmosphere(elevation,turbidity,rayleigh,mie){const phi=Math.PI/2-THREE.MathUtils.degToRad(elevation),theta=THREE.MathUtils.degToRad(160);skySun.setFromSphericalCoords(1,phi,theta);skyUniforms.sunPosition.value.copy(skySun);skyUniforms.turbidity.value=turbidity;skyUniforms.rayleigh.value=rayleigh;skyUniforms.mieCoefficient.value=mie;sun.position.copy(skySun).multiplyScalar(160);}
syncAtmosphere(7,7.2,2.2,.004);
const mats={road:new THREE.MeshPhysicalMaterial({color:0x858786,roughness:.88,metalness:.02,clearcoat:.12,clearcoatRoughness:.55}),line:new THREE.MeshStandardMaterial({color:0xd8d6c2,roughness:.8}),rock:new THREE.MeshStandardMaterial({color:0x45544a,roughness:.98}),grass:new THREE.MeshStandardMaterial({color:0x23472d,roughness:1,vertexColors:true}),leaf:new THREE.MeshStandardMaterial({color:0x1c4c2b,roughness:.92}),leaf2:new THREE.MeshStandardMaterial({color:0x35633b,roughness:.9}),wood:new THREE.MeshStandardMaterial({color:0x453b2b,roughness:.9}),metal:new THREE.MeshStandardMaterial({color:0x858d88,metalness:.8,roughness:.32}),white:new THREE.MeshStandardMaterial({color:0xe8e4d7,roughness:.7}),water:new THREE.MeshPhysicalMaterial({color:0x8ac8d0,metalness:.08,roughness:.12,clearcoat:1,transparent:true,opacity:.82})};
const textureLoader=new THREE.TextureLoader();
function loadPbr(url,color=false){const t=textureLoader.load(url,()=>{},undefined,()=>console.warn("Optional PBR texture unavailable:",url));t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());if(color)t.colorSpace=THREE.SRGBColorSpace;return t;}
const rockDiffuse=loadPbr("https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/rock_01/rock_01_diff_1k.jpg",true);
const rockNormal=loadPbr("https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/rock_01/rock_01_nor_gl_1k.jpg");
const rockRough=loadPbr("https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/rock_01/rock_01_rough_1k.jpg");
rockDiffuse.repeat.set(2,2);rockNormal.repeat.set(2,2);rockRough.repeat.set(2,2);
mats.rock=new THREE.MeshPhysicalMaterial({map:rockDiffuse,normalMap:rockNormal,roughnessMap:rockRough,roughness:.93,normalScale:new THREE.Vector2(.7,.7)});
const asphaltDiffuse=loadPbr("https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/asphalt_01/asphalt_01_diff_1k.jpg",true);
const asphaltNormal=loadPbr("https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/asphalt_01/asphalt_01_nor_gl_1k.jpg");
const asphaltRough=loadPbr("https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/asphalt_01/asphalt_01_rough_1k.jpg");
const grassDiffuse=loadPbr("https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/leafy_grass/leafy_grass_diff_1k.jpg",true);
const grassNormal=loadPbr("https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/leafy_grass/leafy_grass_nor_gl_1k.jpg");
const grassRough=loadPbr("https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/leafy_grass/leafy_grass_rough_1k.jpg");
mats.grass.map=grassDiffuse;mats.grass.normalMap=grassNormal;mats.grass.normalScale.set(.85,.85);mats.grass.roughnessMap=grassRough;mats.grass.color.set(0xffffff);mats.grass.needsUpdate=true;
asphaltDiffuse.repeat.set(5,1);asphaltNormal.repeat.set(5,1);asphaltRough.repeat.set(5,1);
mats.road.map=asphaltDiffuse;mats.road.normalMap=asphaltNormal;mats.road.normalScale.set(.65,.65);mats.road.roughnessMap=asphaltRough;mats.road.needsUpdate=true;
// The HDRI is used for image-based reflections on the imported car paint and wet road.
new RGBELoader().load("https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/2k/rainforest_trail_2k.hdr",hdr=>{hdr.mapping=THREE.EquirectangularReflectionMapping;const pmrem=new THREE.PMREMGenerator(renderer);const env=pmrem.fromEquirectangular(hdr);scene.environment=env.texture;scene.environmentIntensity=1.15;hdr.dispose();pmrem.dispose();},undefined,e=>console.warn("Optional rainforest HDRI unavailable",e));
const rand=(a,b)=>a+Math.random()*(b-a);
const trackPoints=[new THREE.Vector3(0,0,0),new THREE.Vector3(0,0,70),new THREE.Vector3(30,0,125),new THREE.Vector3(85,0,150),new THREE.Vector3(145,0,130),new THREE.Vector3(175,0,75),new THREE.Vector3(155,0,15),new THREE.Vector3(110,0,-35),new THREE.Vector3(70,0,-95),new THREE.Vector3(10,0,-115),new THREE.Vector3(-50,0,-80),new THREE.Vector3(-80,0,-25),new THREE.Vector3(-55,0,35)];
const curve=new THREE.CatmullRomCurve3(trackPoints,true,"catmullrom",.22), samples=420, roadWidth=12;
// Sculpt a broad, asymmetric ghat valley around the road instead of using a flat ground plane and repeated cone mountains.
const routeSamples=Array.from({length:240},(_,i)=>({p:curve.getPointAt(i/240),t:curve.getTangentAt(i/240)}));
function smooth(a,b,x){const q=THREE.MathUtils.clamp((x-a)/(b-a),0,1);return q*q*(3-2*q)}
function terrainHeightAt(x,z){
  let best=1e9,near=null;
  for(const sample of routeSamples){const dx=x-sample.p.x,dz=z-sample.p.z,d=dx*dx+dz*dz;if(d<best){best=d;near=sample}}
  const dist=Math.sqrt(best),sideX=-near.t.z,sideZ=near.t.x;
  const signed=(x-near.p.x)*sideX+(z-near.p.z)*sideZ;
  const blend=smooth(5,76,dist);
  const broadNoise=Math.sin(x*.021+Math.cos(z*.016)*1.8)*5.5+Math.cos(z*.027-x*.011)*4.2+Math.sin((x+z)*.047)*2.1;
  const foldedRidge=Math.sin(x*.045+z*.032)*4.5+Math.cos(z*.061-x*.024)*2.7;
  const cliffBand=Math.exp(-Math.pow((dist-34)/15,2));
  const sideRise=signed>=0?25:-36;
  let h=-.13+blend*(sideRise+broadNoise+foldedRidge);
  h+=(signed>=0?8:-11)*cliffBand;
  h+=blend*Math.max(0,dist-110)*.035*Math.sin(x*.018+z*.013);
  return THREE.MathUtils.clamp(h,-54,58);
}
function buildGhatTerrain(){
  const n=190,size=680,half=size/2,positions=[],colors=[],uvs=[],grassIndices=[],rockIndices=[],heights=[],color=new THREE.Color(),step=size/n;
  for(let iz=0;iz<=n;iz++){
    const z=-half+step*iz;
    for(let ix=0;ix<=n;ix++){
      const x=-half+step*ix,y=terrainHeightAt(x,z);heights.push(y);positions.push(x,y,z);uvs.push(ix/n*340,iz/n*340);
      const detail=(Math.sin(x*.13+z*.09)+Math.cos(z*.16-x*.07))*.055;
      let r,g,b;
      if(y>15){r=.70+detail;g=.68+detail;b=.56+detail}
      else if(y<-12){r=.48+detail;g=.68+detail;b=.48+detail}
      else{r=.74+detail;g=.88+detail;b=.66+detail}
      color.setRGB(THREE.MathUtils.clamp(r,.4,1),THREE.MathUtils.clamp(g,.45,1),THREE.MathUtils.clamp(b,.35,1));
      colors.push(color.r,color.g,color.b);
    }
  }
  for(let iz=0;iz<n;iz++)for(let ix=0;ix<n;ix++){
    const a=iz*(n+1)+ix,b=a+1,c=a+n+1,d=c+1;
    const h00=heights[a],h10=heights[b],h01=heights[c],h11=heights[d];
    const dx=((h10+h11)-(h00+h01))/(2*step),dz=((h01+h11)-(h00+h10))/(2*step);
    const target=Math.hypot(dx,dz)>.52?rockIndices:grassIndices;
    // Upward-facing winding. Use two material groups only, so the whole terrain stays inexpensive to draw.
    target.push(a,c,b,b,c,d);
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute("position",new THREE.Float32BufferAttribute(positions,3));
  geo.setAttribute("color",new THREE.Float32BufferAttribute(colors,3));
  geo.setAttribute("uv",new THREE.Float32BufferAttribute(uvs,2));
  geo.setIndex([...grassIndices,...rockIndices]);
  geo.addGroup(0,grassIndices.length,0);
  geo.addGroup(grassIndices.length,rockIndices.length,1);
  geo.computeVertexNormals();
  const mesh=new THREE.Mesh(geo,[mats.grass,mats.rock]);mesh.receiveShadow=true;mesh.frustumCulled=false;scene.add(mesh);return mesh;
}
const ghatTerrain=buildGhatTerrain();
// Irregular boulders and exposed rock shelves break up the green slopes.
const rockGeo=new THREE.IcosahedronGeometry(1,2);for(let i=0;i<170;i++){const t=Math.random(),p=curve.getPointAt(t),tan=curve.getTangentAt(t),side=new THREE.Vector3(-tan.z,0,tan.x).normalize(),sgn=Math.random()<.5?1:-1,dist=rand(10,42),x=p.x+side.x*dist*sgn,z=p.z+side.z*dist*sgn,rock=new THREE.Mesh(rockGeo,mats.rock);rock.position.set(x,terrainHeightAt(x,z)+rand(.2,2),z);rock.scale.set(rand(2,7),rand(1.2,4.5),rand(2,6));rock.rotation.set(rand(-.2,.2),rand(0,6),rand(-.2,.2));rock.castShadow=true;rock.receiveShadow=true;scene.add(rock)}
function ribbon(width,y,material){const verts=[],uv=[],idx=[];for(let i=0;i<=samples;i++){const t=i/samples,p=curve.getPointAt(t),tan=curve.getTangentAt(t),side=new THREE.Vector3(-tan.z,0,tan.x).normalize();for(const k of [-1,1]){verts.push(p.x+side.x*width/2,y,p.z+side.z*width/2);uv.push(k===-1?0:1,t*curve.getLength()/2.2)}if(i<samples){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}}const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(verts,3));g.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();const mesh=new THREE.Mesh(g,material);mesh.receiveShadow=true;mesh.castShadow=false;scene.add(mesh);return mesh}
ribbon(roadWidth,-.12,mats.road);ribbon(roadWidth+.55,-.13,new THREE.MeshStandardMaterial({color:0x77776a,roughness:1}));
const edgeMat=new THREE.MeshStandardMaterial({color:0xe7dfc9,roughness:.8});
for(const side of [-1,1]){const pts=[];for(let i=0;i<=samples;i++){const p=curve.getPointAt(i/samples),t=curve.getTangentAt(i/samples),n=new THREE.Vector3(-t.z,0,t.x).normalize();pts.push(new THREE.Vector3(p.x+n.x*(roadWidth/2-.55)*side,.01,p.z+n.z*(roadWidth/2-.55)*side))}const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:0xe8dfca}));scene.add(line)}
// broken center markings
for(let i=0;i<samples;i+=5){const t=i/samples,p=curve.getPointAt(t),tan=curve.getTangentAt(t),dash=new THREE.Mesh(new THREE.BoxGeometry(.12,.025,2.4),mats.line);dash.position.set(p.x,.015,p.z);dash.rotation.y=Math.atan2(tan.x,tan.z);scene.add(dash)}
// Guardrail posts, beams and striped hairpin warning markers
const postGeo=new THREE.BoxGeometry(.22,.75,.22),beamGeo=new THREE.BoxGeometry(.18,.18,4.5);
for(const side of [-1,1])for(let i=0;i<samples;i+=5){const t=i/samples,p=curve.getPointAt(t),tan=curve.getTangentAt(t),n=new THREE.Vector3(-tan.z,0,tan.x).normalize(),x=p.x+n.x*(roadWidth/2+1.1)*side,z=p.z+n.z*(roadWidth/2+1.1)*side;if(i%10===0){const post=new THREE.Mesh(postGeo,mats.metal);post.position.set(x,.38,z);post.castShadow=true;scene.add(post)}if(i%10===0){const beam=new THREE.Mesh(beamGeo,mats.metal);beam.position.set(x,.72,z);beam.rotation.y=Math.atan2(tan.x,tan.z);beam.castShadow=true;scene.add(beam)}}
// The terrain mesh provides the distant layered ridges; no low-poly cone ring is used.
// Instanced forest: trunks and layered crowns
const treeCount=850, trunkGeo=new THREE.CylinderGeometry(.18,.35,5,7), crownGeo=new THREE.ConeGeometry(3.1,9,8), trunkInstances=new THREE.InstancedMesh(trunkGeo,mats.wood,treeCount), crowns=new THREE.InstancedMesh(crownGeo,mats.leaf,treeCount), dummy=new THREE.Object3D();
for(let i=0;i<treeCount;i++){const t=Math.random(),p=curve.getPointAt(t),tan=curve.getTangentAt(t),side=new THREE.Vector3(-tan.z,0,tan.x).normalize(),s=(Math.random()<.5?-1:1)*rand(15,115),x=p.x+side.x*s,z=p.z+side.z*s,y=-.5+rand(-1,2),scale=rand(.55,1.55);dummy.position.set(x,y+2.5*scale,z);dummy.scale.setScalar(scale);dummy.rotation.y=rand(0,6);dummy.updateMatrix();trunkInstances.setMatrixAt(i,dummy.matrix);dummy.position.y=y+7*scale;dummy.updateMatrix();crowns.setMatrixAt(i,dummy.matrix)}
scene.add(trunkInstances,crowns);trunkInstances.castShadow=true;crowns.castShadow=true;

// Replace the low-detail fallback canopy with CC0 rainforest meshes when the network asset is available.
async function addInstancedGlbVegetation(url,count,minDistance,maxDistance,minScale,maxScale){
  const loader=new GLTFLoader(),gltf=await loader.loadAsync(url),template=gltf.scene;
  const bounds=new THREE.Box3().setFromObject(template);template.position.y-=bounds.min.y;template.updateMatrixWorld(true);
  const placements=[];
  for(let i=0;i<count;i++){
    const t=Math.random(),p=curve.getPointAt(t),tan=curve.getTangentAt(t),side=new THREE.Vector3(-tan.z,0,tan.x).normalize();
    const sign=Math.random()<.5?-1:1,d=rand(minDistance,maxDistance),x=p.x+side.x*d*sign,z=p.z+side.z*d*sign;
    const q=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),rand(0,Math.PI*2)),sc=rand(minScale,maxScale);
    placements.push({position:new THREE.Vector3(x,terrainHeightAt(x,z),z),quaternion:q,scale:sc});
  }
  const parts=[];template.traverse(o=>{if(o.isMesh){parts.push({geometry:o.geometry,material:o.material,matrix:o.matrixWorld.clone()})}});
  for(const part of parts){
    const inst=new THREE.InstancedMesh(part.geometry,part.material,count);inst.castShadow=true;inst.receiveShadow=true;inst.frustumCulled=false;
    placements.forEach((p,i)=>{const scale=new THREE.Vector3(p.scale,p.scale,p.scale),placement=new THREE.Matrix4().compose(p.position,p.quaternion,scale);inst.setMatrixAt(i,placement.multiply(part.matrix))});
    inst.instanceMatrix.needsUpdate=true;inst.computeBoundingSphere();scene.add(inst);
  }
  return true;
}
const vegetationLoader=(async()=>{
  try{
    await addInstancedGlbVegetation("https://cdn.3dassets.dev/assets/36136/v1/model.glb",118,22,108,.9,1.85);
    trunkInstances.visible=false;crowns.visible=false;
    // A lower layer of broad-leaf plants creates scale and depth near the road shoulder.
    await addInstancedGlbVegetation("https://cdn.3dassets.dev/assets/6826/v1/model.glb",180,11,27,.72,1.35);
    console.info("GHAT RUSH CC0 rainforest vegetation loaded");
  }catch(error){console.warn("CC0 rainforest models unavailable; keeping procedural vegetation",error)}
})();

// waterfall ribbons down cliff faces
for(let i=0;i<7;i++){const t=(.08+i*.137)%1,p=curve.getPointAt(t),tan=curve.getTangentAt(t),n=new THREE.Vector3(-tan.z,0,tan.x).normalize(),side=i%2?1:-1;const x=p.x+n.x*side*rand(24,36),z=p.z+n.z*side*rand(24,36),h=rand(18,34);const fall=new THREE.Mesh(new THREE.PlaneGeometry(rand(2,4),h),mats.water);fall.position.set(x,h/2-2,z);fall.rotation.y=rand(-.3,.3);scene.add(fall);const pool=new THREE.Mesh(new THREE.CircleGeometry(rand(3,6),20),mats.water);pool.rotation.x=-Math.PI/2;pool.position.set(x,-.55,z+3);scene.add(pool)}
// mist banks
const mistMat=new THREE.MeshBasicMaterial({color:0xd8e5dc,transparent:true,opacity:.12,depthWrite:false});
for(let i=0;i<34;i++){const fog=new THREE.Mesh(new THREE.SphereGeometry(rand(7,17),12,8),mistMat);fog.scale.y=.35;fog.position.set(rand(-200,200),rand(4,24),rand(-200,200));scene.add(fog)}

const rainCount=2100,rainPositions=new Float32Array(rainCount*3);
for(let i=0;i<rainCount;i++){rainPositions[i*3]=rand(-90,90);rainPositions[i*3+1]=rand(3,55);rainPositions[i*3+2]=rand(-90,90)}
const rainGeometry=new THREE.BufferGeometry();rainGeometry.setAttribute("position",new THREE.BufferAttribute(rainPositions,3));
const rainMaterial=new THREE.PointsMaterial({color:0xc9e4e8,size:.11,transparent:true,opacity:.42,depthWrite:false,sizeAttenuation:true});
const rainPoints=new THREE.Points(rainGeometry,rainMaterial);rainPoints.visible=false;scene.add(rainPoints);

// car models with detailed body, glass, wheel assemblies
const carSpecs={hatch:{name:"AGILE GT",color:0xe6e8e2,speed:220,accel:4.8,handling:92,grip:1.1},rally:{name:"MONSOON RS",color:0x2c77d2,speed:245,accel:4.2,handling:87,grip:1.3},muscle:{name:"THUNDER V8",color:0xb52d25,speed:285,accel:4.1,handling:75,grip:.92},super:{name:"APEX TURBO",color:0xd8d9d2,speed:340,accel:2.7,handling:80,grip:1.0}};
const wheelGeo=new THREE.CylinderGeometry(.48,.48,.34,24),rubber=new THREE.MeshStandardMaterial({color:0x111313,roughness:.95}),rim=new THREE.MeshStandardMaterial({color:0xaeb8b6,metalness:.9,roughness:.22}),glass=new THREE.MeshPhysicalMaterial({color:0x172a30,metalness:.3,roughness:.12,clearcoat:1,clearcoatRoughness:.08});
function buildCar(color){const root=new THREE.Group(),paint=new THREE.MeshPhysicalMaterial({color,metalness:.72,roughness:.24,clearcoat:1,clearcoatRoughness:.12}),dark=new THREE.MeshStandardMaterial({color:0x090e0f,metalness:.6,roughness:.35}),head=new THREE.MeshStandardMaterial({color:0xe7f3ff,emissive:0xc5e8ff,emissiveIntensity:2.5}),tail=new THREE.MeshStandardMaterial({color:0xff1d12,emissive:0xff1309,emissiveIntensity:2});
const body=new THREE.Mesh(new THREE.BoxGeometry(2.12,.62,4.55),paint);body.position.y=.85;body.castShadow=true;root.add(body);
const hood=new THREE.Mesh(new THREE.BoxGeometry(1.98,.22,1.2),paint);hood.position.set(0,1.13,1.35);root.add(hood);
const cabin=new THREE.Mesh(new THREE.BoxGeometry(1.72,.82,2.1),glass);cabin.position.set(0,1.48,-.12);cabin.castShadow=true;root.add(cabin);
const roof=new THREE.Mesh(new THREE.BoxGeometry(1.7,.12,1.65),paint);roof.position.set(0,1.91,-.2);root.add(roof);
const bumper=new THREE.Mesh(new THREE.BoxGeometry(2.05,.25,.18),dark);bumper.position.set(0,.56,2.28);root.add(bumper);
for(const x of [-.72,.72]){const light=new THREE.Mesh(new THREE.BoxGeometry(.42,.13,.05),head);light.position.set(x,.98,2.31);root.add(light);const rear=new THREE.Mesh(new THREE.BoxGeometry(.48,.13,.05),tail);rear.position.set(x,.98,-2.31);root.add(rear)}
const wheels=[];for(const x of [-1,1])for(const z of [-1.42,1.42]){const w=new THREE.Group();w.position.set(x,.55,z);const tyre=new THREE.Mesh(wheelGeo,rubber);tyre.rotation.z=Math.PI/2;w.add(tyre);const hub=new THREE.Mesh(new THREE.CylinderGeometry(.26,.26,.355,20),rim);hub.rotation.z=Math.PI/2;w.add(hub);for(let j=0;j<5;j++){const spoke=new THREE.Mesh(new THREE.BoxGeometry(.045,.44,.055),rim);spoke.position.set(x<0?-.19:.19,0,0);spoke.rotation.x=j*Math.PI/5;w.add(spoke)}root.add(w);wheels.push(w)}
const spoiler=new THREE.Mesh(new THREE.BoxGeometry(1.9,.09,.38),dark);spoiler.position.set(0,1.6,-2);root.add(spoiler);return {root,wheels,paint}}
const player=buildCar(carSpecs.hatch.color);scene.add(player.root);let selected="hatch",mode="sprint",weather="sunset",running=false,paused=false,carT=.008,lateral=0,speed=0,steer=0,nitro=100,drift=0,driftPoints=0,lapTime=0,bestTime=Infinity,crashUntil=0,shake=0,gear=1;
const rivals=[];for(let i=0;i<5;i++){const car=buildCar([0xf0bd3c,0x2678d8,0xe9e8dc,0x9c3340,0x26332d][i]);car.root.scale.setScalar(.83);scene.add(car.root);rivals.push({car,t:(.012+i*.012),speed:rand(.00012,.00018),lane:(i%2?1:-1)*rand(2.5,4),phase:rand(0,6)})}

const vehicleModelUrls={
  hatch:"https://cdn.3dassets.dev/assets/32494/v1/model.glb",
  rally:"https://cdn.3dassets.dev/assets/32514/v1/model.glb",
  muscle:"https://cdn.3dassets.dev/assets/32515/v1/model.glb",
  super:"https://cdn.3dassets.dev/assets/32495/v1/model.glb"
};
const vehicleLoader=new GLTFLoader(),vehicleCache=new Map();
async function loadVehicleModel(id){
  if(!vehicleCache.has(id))vehicleCache.set(id,vehicleLoader.loadAsync(vehicleModelUrls[id]));
  return vehicleCache.get(id);
}
async function applyVehicleAsset(car,id){
  const token=(car.assetToken||0)+1;car.assetToken=token;
  try{
    const gltf=await loadVehicleModel(id);if(car.assetToken!==token)return;
    const model=gltf.scene.clone(true);model.updateMatrixWorld(true);
    const box=new THREE.Box3().setFromObject(model),center=box.getCenter(new THREE.Vector3());
    model.position.x-=center.x;model.position.z-=center.z;model.position.y-=box.min.y;model.updateMatrixWorld(true);
    model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;const mats=Array.isArray(o.material)?o.material:[o.material];mats.forEach(m=>{if(m){m.envMapIntensity=1.25;m.needsUpdate=true}})}});
    car.root.clear();car.root.add(model);car.wheels=[];
    car.animationMixer=new THREE.AnimationMixer(model);
    const wheelClip=(gltf.animations||[]).find(c=>/wheel.roll/i.test(c.name));
    if(wheelClip){car.wheelAction=car.animationMixer.clipAction(wheelClip);car.wheelAction.play();car.wheelAction.setEffectiveTimeScale(.01)}
    const steerClip=(gltf.animations||[]).find(c=>/steer/i.test(c.name));
    if(steerClip){car.steerAction=car.animationMixer.clipAction(steerClip);car.steerAction.play();car.steerAction.setEffectiveWeight(0)}
    console.info("Loaded CC0 vehicle:",id);
  }catch(error){console.warn("External CC0 vehicle unavailable; using built-in fallback:",id,error)}
}

const rivalModels=["rally","muscle","super","hatch","rally"];rivals.forEach((r,i)=>applyVehicleAsset(r.car,rivalModels[i]));
const keys=new Set();let audio=null,osc=null,gain=null;
function engineSound(){if(audio)return;try{audio=new (window.AudioContext||window.webkitAudioContext)();osc=audio.createOscillator();gain=audio.createGain();osc.type="sawtooth";osc.frequency.value=65;gain.gain.value=.018;osc.connect(gain).connect(audio.destination);osc.start()}catch{}}
function setWeather(w){weather=w;rainPoints.visible=w==='monsoon';document.querySelectorAll(".weather").forEach(b=>b.classList.toggle("active",b.dataset.weather===w));$("#weather-label").textContent={sunset:"GOLDEN HOUR",monsoon:"MONSOON MIST",morning:"CLEAR MORNING"}[w];if(w==="sunset"){syncAtmosphere(4,7.2,2.2,.004);scene.background.set("#a5ada2");scene.fog.color.set("#a7b2a1");scene.fog.density=.009;sun.color.set("#ffd0a0");sun.intensity=3.5;renderer.toneMappingExposure=1.12;mats.road.roughness=.84;mats.road.clearcoat=.16;mats.road.clearcoatRoughness=.42}else if(w==="monsoon"){syncAtmosphere(8,12,1.35,.0025);scene.background.set("#52696a");scene.fog.color.set("#7c918e");scene.fog.density=.018;sun.color.set("#c1d8e5");sun.intensity=1.3;renderer.toneMappingExposure=.88;mats.road.roughness=.18;mats.road.clearcoat=.92;mats.road.clearcoatRoughness=.06}else{syncAtmosphere(27,3.8,2.65,.0015);scene.background.set("#9bc1d0");scene.fog.color.set("#bad0ca");scene.fog.density=.006;sun.color.set("#fff0d0");sun.intensity=3.1;renderer.toneMappingExposure=1.1;mats.road.roughness=.72;mats.road.clearcoat=.22;mats.road.clearcoatRoughness=.32}}
function updateCarSelection(id){selected=id;const s=carSpecs[id];$("#spec-speed").innerHTML=s.speed+' <i>KM/H</i>';$("#spec-accel").innerHTML=s.accel+' <i>SEC</i>';$("#spec-handle").innerHTML=s.handling+' <i>/100</i>';document.querySelectorAll(".car-choice").forEach(b=>b.classList.toggle("selected",b.dataset.car===id));return applyVehicleAsset(player,id)}
document.querySelectorAll(".car-choice").forEach(b=>b.addEventListener("click",()=>updateCarSelection(b.dataset.car)));document.querySelectorAll(".weather").forEach(b=>b.addEventListener("click",()=>setWeather(b.dataset.weather)));$("#mode-sprint").onclick=()=>{mode="sprint";$("#mode-sprint").classList.add("active");$("#mode-time").classList.remove("active")};$("#mode-time").onclick=()=>{mode="time";$("#mode-time").classList.add("active");$("#mode-sprint").classList.remove("active")};
function startRace(){engineSound();if(audio?.state==="suspended")audio.resume();running=true;paused=false;carT=.008;lateral=0;speed=0;nitro=100;lapTime=0;driftPoints=0;rivals.forEach((r,i)=>r.t=(.01+i*.012));$("#garage").classList.remove("active");$("#race").classList.add("active");$("#pause-overlay").classList.remove("visible");$("#pause").textContent="Ⅱ"}
$("#start").onclick=startRace;$("#pause").onclick=()=>{paused=!paused;$("#pause-overlay").classList.toggle("visible",paused);$("#pause").textContent=paused?"▶":"Ⅱ"};$("#resume").onclick=()=>{$("#pause").click()};$("#exit-race").onclick=()=>{running=false;paused=false;$("#race").classList.remove("active");$("#garage").classList.add("active")};
window.addEventListener("keydown",e=>{if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Space"].includes(e.code))e.preventDefault();keys.add(e.code);if(e.code==="Escape"&&running)$("#pause").click();if(e.code==="KeyR")resetCar()});window.addEventListener("keyup",e=>keys.delete(e.code));document.querySelectorAll("[data-key]").forEach(b=>{const k=b.dataset.key;b.addEventListener("pointerdown",e=>{e.preventDefault();keys.add(k)});["pointerup","pointerleave","pointercancel"].forEach(ev=>b.addEventListener(ev,()=>keys.delete(k)))});
$("#sound-btn").onclick=()=>{if(!audio)engineSound();if(gain)gain.gain.value=gain.gain.value>.001?0:.018};
function resetCar(){speed=0;lateral=0;const p=curve.getPointAt(carT);player.root.position.set(p.x,-.12,p.z);crashUntil=0;$("#crash-overlay").classList.remove("visible")}
function roadPose(t,offset=0){const p=curve.getPointAt((t%1+1)%1),tan=curve.getTangentAt((t%1+1)%1),side=new THREE.Vector3(-tan.z,0,tan.x).normalize();return {p:p.addScaledVector(side,offset),tan,side}}
function update(dt,now){if(running&&!paused){lapTime+=dt;const s=carSpecs[selected],acc=keys.has("ArrowUp")||keys.has("KeyW"),brake=keys.has("ArrowDown")||keys.has("KeyS"),left=keys.has("ArrowLeft")||keys.has("KeyA"),right=keys.has("ArrowRight")||keys.has("KeyD"),hand=keys.has("Space"),boost=keys.has("ShiftLeft")||keys.has("ShiftRight")||keys.has("Shift");
if(acc)speed+=dt*(selected==="super"?21:selected==="muscle"?18:16);else speed-=dt*3.1;if(brake)speed-=dt*24;const usingNitro=boost&&nitro>0&&speed>8;if(usingNitro){speed+=dt*18;nitro=Math.max(0,nitro-dt*30)}else nitro=Math.min(100,nitro+dt*5);speed=THREE.MathUtils.clamp(speed,0,usingNitro?s.speed/3.6+8:s.speed/3.6);
const steerInput=(right?1:0)-(left?1:0);steer=THREE.MathUtils.damp(steer,steerInput,7,dt);const grip=s.grip*(hand?.68:1);lateral=THREE.MathUtils.clamp(lateral+steer*dt*(.13+speed*.009),-7,7);lateral*=Math.pow(hand?.994:.965,dt*60);carT=(carT+speed*dt/(curve.getLength()))%1;
const pose=roadPose(carT,lateral);player.root.position.copy(pose.p);player.root.position.y=-.12;const heading=Math.atan2(pose.tan.x,pose.tan.z)-steer*.13-Math.atan2(lateral*.04,Math.max(speed,2));player.root.rotation.y=heading;player.root.rotation.z=-steer*speed*.0025;player.wheels.forEach(w=>w.rotation.x+=speed*dt*1.8);
if(Math.abs(lateral)>5.2){speed*=.96;shake=.22;$("#crash-overlay").classList.add("visible");crashUntil=now+1400}else if(now>crashUntil)$("#crash-overlay").classList.remove("visible");
if(hand&&speed>13&&Math.abs(steer)>.25){drift+=dt;driftPoints+=dt*speed*8}else{drift=Math.max(0,drift-dt*1.5)}if(osc)osc.frequency.setTargetAtTime(55+speed*5,audio.currentTime,.06);
rivals.forEach((r,i)=>{r.t=(r.t+r.speed*dt*(speed/23+.6))%1;const rp=roadPose(r.t,r.lane);r.car.root.position.copy(rp.p);r.car.root.position.y=-.12;r.car.root.rotation.y=Math.atan2(rp.tan.x,rp.tan.z);r.car.wheels.forEach(w=>w.rotation.x+=speed*dt*1.5)});
$("#speed").textContent=String(Math.round(speed*3.6)).padStart(3,"0");$("#gear").textContent=speed<2?"1":String(Math.min(6,Math.floor(speed/9)+1));$("#rpm").textContent=Math.round(1100+speed*270);$("#rpm-bar").style.width=Math.min(100,15+speed/ (s.speed/3.6)*85)+"%";$("#nitro-bar").style.width=nitro+"%";$("#nitro-label").textContent=Math.round(nitro)+"%";$("#timer").textContent=formatTime(lapTime);$("#best").textContent=bestTime===Infinity?"--:--.--":formatTime(bestTime);$("#drift-score strong").textContent=Math.round(driftPoints);$("#drift-score b").textContent="×"+(1+Math.min(4,drift/2)).toFixed(1);$("#position").innerHTML="1<span>/"+(mode==="sprint"?"6":"1")+"</span>";}
if(rainPoints.visible){const a=rainGeometry.attributes.position.array;for(let i=0;i<rainCount;i++){a[i*3]+=speed*dt*.08;a[i*3+1]-=dt*56;a[i*3+2]-=speed*dt*.22;if(a[i*3+1]<camera.position.y-8){a[i*3]=camera.position.x+rand(-85,85);a[i*3+1]=camera.position.y+rand(18,55);a[i*3+2]=camera.position.z+rand(-85,85)}}rainGeometry.attributes.position.needsUpdate=true;}
if(player.animationMixer){player.wheelAction?.setEffectiveTimeScale(Math.max(.01,speed/18));player.steerAction?.setEffectiveWeight(Math.min(1,Math.abs(steer)));player.animationMixer.update(dt)}
rivals.forEach(r=>{if(r.car.animationMixer){r.car.wheelAction?.setEffectiveTimeScale(Math.max(.03,(speed/23)*.8));r.car.animationMixer.update(dt)}});
const p=player.root.position;const forward=new THREE.Vector3(Math.sin(player.root.rotation.y),0,Math.cos(player.root.rotation.y));const desired=p.clone().addScaledVector(forward,-10);desired.y+=5.3;camera.position.lerp(desired,1-Math.pow(.0005,dt));camera.lookAt(p.x,p.y+1.2,p.z);camera.fov=THREE.MathUtils.damp(camera.fov,58+speed*.45,2,dt);camera.updateProjectionMatrix();if(shake>0){camera.position.x+=rand(-shake,shake);camera.position.y+=rand(-shake,shake);shake=Math.max(0,shake-dt)}
}
function formatTime(t){const m=Math.floor(t/60),s=(t%60).toFixed(2).padStart(5,"0");return String(m).padStart(2,"0")+":"+s}
function drawRadar(){const c=$("#radar"),ctx=c.getContext("2d");ctx.clearRect(0,0,180,180);ctx.save();ctx.translate(90,90);ctx.rotate(-player.root.rotation.y);ctx.strokeStyle="#73856b";ctx.lineWidth=10;ctx.beginPath();for(let i=0;i<=100;i++){const p=curve.getPointAt(i/100);const x=p.x*.28,y=p.z*.28;i?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.stroke();ctx.fillStyle="#d5f36a";ctx.beginPath();ctx.arc(0,0,5,0,Math.PI*2);ctx.fill();ctx.restore()}
let last=performance.now(),radarTick=0;function frame(now){const dt=Math.min(.04,(now-last)/1000);last=now;update(dt,now);radarTick+=dt;if(radarTick>.1){drawRadar();radarTick=0}composer.render();requestAnimationFrame(frame)}
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);composer.setSize(innerWidth,innerHeight)}window.addEventListener("resize",resize);
setWeather("sunset");const loader=$("#loading");const playerAssetReady=updateCarSelection("hatch");resetCar();Promise.allSettled([playerAssetReady,vegetationLoader]).then(()=>loader.classList.add("hidden"));setTimeout(()=>loader.classList.add("hidden"),12000);requestAnimationFrame(frame);
