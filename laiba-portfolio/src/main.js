import * as THREE from 'three';
import './style.css';

// Interactive neural field: connected nodes respond gently to pointer movement.
const canvas = document.querySelector('#neural');
const stage = document.querySelector('.neural-stage');
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
camera.position.z = 8;
const renderer = new THREE.WebGLRenderer({canvas, alpha:true, antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setClearColor(0x000000, 0);
const group = new THREE.Group(); scene.add(group);
const nodes = []; const count = 76;
for (let i=0;i<count;i++) {
  const phi = Math.acos(-1 + (2*i)/count), theta = Math.sqrt(count*Math.PI)*phi;
  const radius = 2.05 + Math.sin(i*2.31)*0.18;
  const base = new THREE.Vector3(radius*Math.sin(phi)*Math.cos(theta), radius*Math.sin(phi)*Math.sin(theta), radius*Math.cos(phi));
  const dot = new THREE.Mesh(new THREE.SphereGeometry(i%8===0?0.065:0.033,12,12), new THREE.MeshBasicMaterial({color:i%8===0?0xffc3a6:0xe89a76, transparent:true, opacity:i%8===0?1:.72}));
  dot.position.copy(base); group.add(dot); nodes.push({base,dot,phase:i*0.7});
}
const positions=[];
for(let i=0;i<count;i++) for(let j=i+1;j<count;j++) if(nodes[i].base.distanceTo(nodes[j].base)<1.05) positions.push(i,j);
const lineGeo=new THREE.BufferGeometry(); const linePos=new Float32Array(positions.length*3); lineGeo.setAttribute('position',new THREE.BufferAttribute(linePos,3));
const lines=new THREE.LineSegments(lineGeo,new THREE.LineBasicMaterial({color:0xc77879,transparent:true,opacity:.27})); group.add(lines);
const core=new THREE.Mesh(new THREE.IcosahedronGeometry(.65,2),new THREE.MeshPhysicalMaterial({color:0x8c455c,metalness:.55,roughness:.22,wireframe:true,transparent:true,opacity:.7})); group.add(core);
scene.add(new THREE.AmbientLight(0xffffff,1)); const light=new THREE.PointLight(0xffb18e,22,12);light.position.set(3,2,4);scene.add(light);
let tx=0,ty=0,px=0,py=0;
stage.addEventListener('pointermove',e=>{const r=stage.getBoundingClientRect();tx=((e.clientX-r.left)/r.width-.5)*1.1;ty=((e.clientY-r.top)/r.height-.5)*.8;});
stage.addEventListener('pointerleave',()=>{tx=0;ty=0;});
function resize(){const w=stage.clientWidth,h=stage.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}new ResizeObserver(resize).observe(stage);resize();
const clock=new THREE.Clock(); function animate(){const t=clock.getElapsedTime();px+=(tx-px)*.035;py+=(ty-py)*.035;group.rotation.y=t*.08+px;group.rotation.x=Math.sin(t*.18)*.12+py;core.rotation.x=t*.16;core.rotation.y=-t*.2;
 nodes.forEach((n,i)=>{const pulse=1+Math.sin(t*1.2+n.phase)*.035;n.dot.position.copy(n.base).multiplyScalar(pulse);});
 const arr=lineGeo.attributes.position.array;positions.forEach((n,k)=>{const v=nodes[n].dot.position;arr[k*3]=v.x;arr[k*3+1]=v.y;arr[k*3+2]=v.z;});lineGeo.attributes.position.needsUpdate=true;renderer.render(scene,camera);requestAnimationFrame(animate);}animate();

// Smooth in-view entrances and active navigation.
const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target);}}),{threshold:.12});document.querySelectorAll('.section,.project').forEach(el=>{el.classList.add('reveal');observer.observe(el);});
const skillSets={languages:['PYTHON','JAVA','C++','SQL'],tools:['HTML','CSS','JAVASCRIPT','STREAMLIT','GIT','GITHUB','SQL SERVER'],interests:['UI / UX DESIGN','ARTIFICIAL INTELLIGENCE','HUMAN-COMPUTER INTERACTION','CREATIVE TECHNOLOGY']};
document.querySelectorAll('.skill-tabs button').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.skill-tabs button').forEach(x=>x.classList.toggle('active',x===b));const list=document.querySelector('#skill-list');list.classList.remove('pop');void list.offsetWidth;list.innerHTML=skillSets[b.dataset.tab].map(x=>`<span>${x}</span>`).join('');list.classList.add('pop');}));
const projectData={rxlens:{k:'01 / AI HACKATHON PROJECT',t:'RxLens',d:'A prototype that reads medicine packaging, lets the user confirm extracted brand and strength details, and checks ingredients against a curated local reference database for possible duplicate active ingredients. It is an information-checking prototype, not a medical advice tool.',tags:['PYTHON','STREAMLIT','GOOGLE GENAI','REFERENCE DATA']},gesture:{k:'02 / INTERACTIVE EXPERIENCE',t:'Gesture Presentation Controller',d:'A hands-free presentation controller concept that uses hand gestures to move between slides. The idea explores more natural interaction without relying on a keyboard or clicker.',tags:['GESTURE INPUT','INTERACTION DESIGN']},attendance:{k:'03 / DATABASE SYSTEM',t:'Student Attendance Management',d:'An academic database project organized around student, teacher, course, department, attendance and admin login records. It explored relational data organization and connected application components.',tags:['SQL SERVER','DATABASE DESIGN','JAVA','WEB COMPONENTS']}};
const modal=document.querySelector('#project-modal');function closeModal(){modal.classList.remove('open');modal.setAttribute('aria-hidden','true');document.body.classList.remove('modal-open');}
document.querySelectorAll('.project').forEach(card=>card.addEventListener('click',()=>{const d=projectData[card.dataset.project];document.querySelector('#modal-kicker').textContent=d.k;document.querySelector('#modal-title').textContent=d.t;document.querySelector('#modal-description').textContent=d.d;document.querySelector('#modal-tags').innerHTML=d.tags.map(x=>`<span>${x}</span>`).join('');modal.classList.add('open');modal.setAttribute('aria-hidden','false');document.body.classList.add('modal-open');}));
document.querySelector('.modal-close').addEventListener('click',closeModal);document.querySelector('.modal-backdrop').addEventListener('click',closeModal);document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal();});
const menu=document.querySelector('.menu-toggle'),nav=document.querySelector('.nav');menu.addEventListener('click',()=>nav.classList.toggle('open'));nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>nav.classList.remove('open')));
// Soft peach glow that follows the cursor
document.addEventListener('pointermove', (e) => {
  document.documentElement.style.setProperty('--mx', `${e.clientX}px`);
  document.documentElement.style.setProperty('--my', `${e.clientY}px`);
});