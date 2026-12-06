(() => {
  "use strict";
  const style=document.createElement("style");
  style.textContent=`
  #drips3DOverlay{position:fixed;inset:0;z-index:1100;background:#050713ed;display:none;align-items:center;justify-content:center;padding:14px}
  #drips3DOverlay.open{display:flex}.d3-panel{width:min(1050px,100%);height:min(92dvh,850px);overflow:auto;background:#10172a;border:1px solid #343b59;border-radius:20px;padding:clamp(14px,3vw,25px);color:#f5f5ff}
  .d3-head{display:flex;justify-content:space-between;align-items:center;gap:10px;border-bottom:1px solid #2b3450;padding-bottom:13px}.d3-head h2{font-size:19px;margin:0}.d3-muted{font-size:11px;color:#9ca6c2;line-height:1.6}
  .d3-close,.d3-btn{border:1px solid #454d6b;background:#202943;color:#fff;border-radius:9px;padding:9px 12px;cursor:pointer}.d3-primary{background:#806be7;border-color:#806be7}
  .d3-layout{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(220px,1fr);gap:14px;margin-top:15px}
  #d3Canvas{width:100%;height:440px;display:block;background:radial-gradient(ellipse at 50% 35%,#33305a,#11172a 68%);border:1px solid #303957;border-radius:13px}
  .d3-controls{display:flex;flex-direction:column;gap:12px}.d3-field{display:flex;flex-direction:column;gap:6px}.d3-field label{font-size:11px;color:#bbc3dc}.d3-field select,.d3-field input{background:#090f20;color:white;border:1px solid #343d5c;border-radius:9px;padding:10px}
  .d3-actions{display:flex;gap:8px;flex-wrap:wrap}.d3-library{margin-top:14px;padding:12px;background:#0b1121;border:1px solid #303957;border-radius:11px}.d3-library h3{font-size:12px;margin:0 0 8px}.d3-saved{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 0;border-top:1px solid #252d46;font-size:11px}.d3-saved button{border:1px solid #454d6b;background:#202943;color:#fff;border-radius:7px;padding:5px 8px;font-size:10px;cursor:pointer}.d3-identity{display:grid;grid-template-columns:1fr 1fr;gap:8px}.d3-identity .d3-field{min-width:0}.d3-status{font-size:11px;color:#bfc8e0;min-height:18px}.d3-disclaimer{margin-top:12px;padding:10px;background:#0b1121;border-radius:9px}
  @media(max-width:700px){.d3-layout{grid-template-columns:1fr}#d3Canvas{height:330px}}
  `;
  document.head.appendChild(style);
  const overlay=document.createElement("div");overlay.id="drips3DOverlay";
  overlay.innerHTML=`<section class="d3-panel" role="dialog" aria-modal="true" aria-label="DRIPSCALLION 3D Cartoon Studio">
    <div class="d3-head"><div><h2>🧊 DRIPSCALLION 3D CARTOON STUDIO</h2><div class="d3-muted">Procedural 3D character preview and simple motion sandbox</div></div><button class="d3-close" id="d3Close">✕</button></div>
    <div class="d3-layout"><div><canvas id="d3Canvas" aria-label="Interactive 3D cartoon character preview"></canvas><div class="d3-muted" style="margin-top:7px">Drag to rotate the view • Scroll to zoom</div></div>
    <div class="d3-controls">
      <div class="d3-field"><label for="d3Name">CHARACTER NAME</label><input id="d3Name" maxlength="32" value="Scalli"/></div>
      <div class="d3-field"><label for="d3Species">CHARACTER TYPE</label><select id="d3Species"><option value="human">Human character</option><option value="cat">Cat</option><option value="dog">Dog</option><option value="lion">Lion</option><option value="fox">Fox</option><option value="rabbit">Rabbit</option><option value="bear">Bear</option><option value="bird">Bird</option><option value="robot">Cute robot</option></select></div>
      <div class="d3-field"><label for="d3Style">CARTOON LOOK</label><select id="d3Style"><option value="friendly">Friendly / cute</option><option value="hero">Adventure hero</option><option value="storybook">Storybook 3D</option></select></div>
      <div class="d3-field"><label for="d3Skin">HUMAN / FUR TONE</label><select id="d3Skin"><option value="#dba77f">Warm brown</option><option value="#8c563d">Deep brown</option><option value="#f0c7a2">Light peach</option><option value="#c88960">Copper</option><option value="#e8e0d4">Cream fur</option><option value="#b77b42">Golden fur</option></select></div>
      <div class="d3-field"><label for="d3Color">BODY COLOR</label><select id="d3Color"><option value="#8b75ed">Purple</option><option value="#e96caa">Pink</option><option value="#4f9bd8">Blue</option><option value="#e4a84e">Gold</option><option value="#64b78d">Green</option></select></div>
      <div class="d3-field"><label for="d3Face">FACE SHAPE</label><select id="d3Face"><option value="oval">Oval</option><option value="round">Round</option><option value="square">Square</option><option value="heart">Heart</option><option value="long">Long</option></select></div>
      <div class="d3-identity"><div class="d3-field"><label for="d3Eyes">EYE STYLE</label><select id="d3Eyes"><option value="round">Round</option><option value="wide">Wide</option><option value="narrow">Narrow</option><option value="sleepy">Sleepy</option></select></div><div class="d3-field"><label for="d3Hair">HAIR / HEAD STYLE</label><select id="d3Hair"><option value="curly">Curly</option><option value="short">Short</option><option value="spiky">Spiky</option><option value="long">Long</option><option value="bald">No hair</option></select></div></div>
      <div class="d3-field"><label for="d3Accessory">SIGNATURE ACCESSORY</label><select id="d3Accessory"><option value="none">None</option><option value="glasses">Glasses</option><option value="cap">Cap</option><option value="earrings">Earrings</option><option value="scarf">Scarf</option><option value="crown">Crown</option></select></div>
      <div class="d3-field"><label for="d3Motion">ANIMATION PREVIEW</label><select id="d3Motion"><option value="idle">Idle / breathing</option><option value="wave">Wave hello</option><option value="walk">Walk in place</option><option value="dance">Dance</option></select></div>
      <div class="d3-actions"><button class="d3-btn d3-primary" id="d3Build">Build character</button><button class="d3-btn" id="d3Unique">Create unique face</button><button class="d3-btn" id="d3Save">Save character</button><button class="d3-btn" id="d3Use">Use in Movie Studio</button><button class="d3-btn" id="d3Reset">Reset view</button></div>
      <div class="d3-library"><h3>MY CHARACTER LIBRARY</h3><div id="d3SavedList" class="d3-muted">No saved characters yet.</div></div>
      <div class="d3-status" id="d3Status" aria-live="polite">Preparing 3D preview…</div>
      <div class="d3-disclaimer d3-muted">This first module creates a live 3D preview using procedural shapes. Character photo generation, custom rigged models, dialogue lip-sync and final MP4 rendering are not connected yet.</div>
    </div></div></section>`;
  document.body.appendChild(overlay);
  let THREE=null,renderer=null,scene=null,camera=null,root=null,parts={},raf=0,drag=null,angle=0,zoom=5.6,start=0;
  const LIB_KEY="dripscallion_3d_characters_v1";
  let identity={face:"oval",eyes:"round",hair:"curly",accessory:"none",seed:1};
  const readLibrary=()=>{try{return JSON.parse(localStorage.getItem(LIB_KEY)||"[]")}catch{return[]}};
  const writeLibrary=items=>localStorage.setItem(LIB_KEY,JSON.stringify(items.slice(-80)));
  const esc=v=>String(v||"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  function currentCharacter(){return {id:"char_"+Date.now().toString(36)+"_"+Math.random().toString(36).slice(2,7),name:$("d3Name").value.trim()||"Character",species:$("d3Species").value,style:$("d3Style").value,skin:$("d3Skin").value,color:$("d3Color").value,face:$("d3Face").value,eyes:$("d3Eyes").value,hair:$("d3Hair").value,accessory:$("d3Accessory").value,seed:identity.seed,description:"Original fictional "+$("d3Species").selectedOptions[0].textContent+" character named "+($("d3Name").value.trim()||"Character")+". Distinct "+$("d3Face").value+" face, "+$("d3Eyes").value+" eyes, "+$("d3Hair").value+" head style, "+$("d3Accessory").value+" accessory, skin/fur "+$("d3Skin").value+", body "+$("d3Color").value+". Keep this exact character design, face and colours consistent in every scene."}};
  const $=id=>document.getElementById(id);
  function say(v){$("d3Status").textContent=v}
  function show(){overlay.style.display="flex";overlay.classList.add("open");document.body.appendChild(overlay);if(!renderer)init3D();else resize()}
  window.openDrips3DStudio=show;
  function close(){overlay.classList.remove("open")}
  $("d3Close").onclick=close;overlay.addEventListener("click",e=>{if(e.target===overlay)close()});
  $("cartoon3DButton")?.addEventListener("click",()=>{document.getElementById("plusMenu")?.classList.remove("open");show()});
  async function init3D(){
    try{
      THREE=await import("https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js");
      const canvas=$("d3Canvas");renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.7));renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);
      scene=new THREE.Scene();camera=new THREE.PerspectiveCamera(35,canvas.clientWidth/canvas.clientHeight,.1,100);camera.position.set(0,1.1,zoom);
      scene.add(new THREE.HemisphereLight(0xffffff,0x51456e,2));const key=new THREE.DirectionalLight(0xffffff,2.2);key.position.set(3,5,4);scene.add(key);
      const floor=new THREE.Mesh(new THREE.CircleGeometry(2.2,64),new THREE.MeshStandardMaterial({color:0x292743,roughness:.9}));floor.rotation.x=-Math.PI/2;floor.position.y=-1.25;scene.add(floor);
      build();animate();say("3D preview ready. Chagua movement au badilisha rangi.");
      canvas.addEventListener("pointerdown",e=>{drag={x:e.clientX,angle}});
      window.addEventListener("pointerup",()=>drag=null);
      window.addEventListener("pointermove",e=>{if(drag){angle=drag.angle+(e.clientX-drag.x)*.01}});
      canvas.addEventListener("wheel",e=>{zoom=Math.max(3.8,Math.min(8,zoom+e.deltaY*.004));camera.position.z=zoom},{passive:true});
      window.addEventListener("resize",resize);
    }catch(e){say("3D preview haijapakia: "+e.message+" — controls bado zinapatikana. Refresh baada ya kuangalia internet.")}
  }
  function mat(color,roughness=.72){return new THREE.MeshStandardMaterial({color,roughness})}
  function sphere(parent,name,pos,scale,material){const m=new THREE.Mesh(new THREE.SphereGeometry(1,24,18),material);m.name=name;m.position.set(...pos);m.scale.set(...scale);parent.add(m);return m}
  function limb(parent,name,a,b,r,material){const v1=new THREE.Vector3(...a),v2=new THREE.Vector3(...b),d=new THREE.Vector3().subVectors(v2,v1);const m=new THREE.Mesh(new THREE.CylinderGeometry(r*.78,r,d.length(),12),material);m.position.copy(v1).add(v2).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());m.name=name;parent.add(m);return m}
  function build(){
    if(!THREE||!scene)return;
    if(root)scene.remove(root);
    root=new THREE.Group();parts={};
    const species=$("d3Species").value,style=$("d3Style").value,color=$("d3Color").value;
    identity={...identity,face:$("d3Face").value,eyes:$("d3Eyes").value,hair:$("d3Hair").value,accessory:$("d3Accessory").value};
    const faceScale={oval:[.56,.56,.48],round:[.59,.54,.49],square:[.58,.53,.49],heart:[.56,.56,.47],long:[.51,.64,.46]}[identity.face]||[.56,.56,.48];
    const eyeScale={round:[.075,.095,.045],wide:[.09,.075,.045],narrow:[.09,.05,.045],sleepy:[.085,.06,.045]}[identity.eyes]||[.075,.095,.045];
    const body=mat(color),skin=mat(species==="human"?$("d3Skin").value:(species==="robot"?"#b9c9df":$("d3Skin").value)),dark=mat("#28243a"),white=mat("#fff"),black=mat("#171827"),nose=mat(species==="human"?"#9a5c55":"#35242a");
    const ear=(x,y,z,sx,sy,sz,material=skin)=>sphere(root,"ear",[x,y,z],[sx,sy,sz],material);
    const eye=(x)=>{sphere(root,"eye",[x,.68,.45],eyeScale,black);sphere(root,"eyeHighlight",[x-.018,.71,.49],[.022,.027,.012],white)};
    if(species==="human"){
      sphere(root,"body",[0,-.32,0],[.48,.67,.34],body);sphere(root,"neck",[0,.25,0],[.16,.22,.16],skin);sphere(root,"head",[0,.65,0],[.56,.56,.48],skin);
      sphere(root,"hair",[0,1.02,-.05],[.57,.27,.49],dark);eye(-.19);eye(.19);sphere(root,"nose",[0,.55,.47],[.055,.075,.045],skin);sphere(root,"smile",[0,.42,.455],[.13,.025,.025],nose);
    }else if(species==="robot"){
      sphere(root,"body",[0,-.35,0],[.58,.66,.38],body);sphere(root,"head",[0,.62,0],[.57,.52,.48],mat("#aebbd2"));sphere(root,"visor",[0,.68,.405],[.39,.2,.08],dark);
      sphere(root,"eyeL",[-.16,.69,.48],[.055,.07,.035],mat("#74e3ff"));sphere(root,"eyeR",[.16,.69,.48],[.055,.07,.035],mat("#74e3ff"));sphere(root,"antenna",[0,1.2,0],[.06,.16,.06],body);
    }else{
      const animalColor=skin;
      sphere(root,"body",[0,-.32,0],[.56,.65,.38],body);
      sphere(root,"head",[0,.58,.02],faceScale,animalColor);
      if(species==="cat"||species==="fox"||species==="rabbit"){
        const earH=species==="rabbit"?.48:.32,earW=species==="rabbit"?.13:.19;
        ear(-.34,1.02,0,earW,earH,.12);ear(.34,1.02,0,earW,earH,.12);
        const inner=mat(species==="fox"?"#e9a0a0":"#d98e9b");
        sphere(root,"innerEarL",[-.34,1.02,.105],[earW*.48,earH*.72,.025],inner);sphere(root,"innerEarR",[.34,1.02,.105],[earW*.48,earH*.72,.025],inner);
      }else if(species==="dog"||species==="bear"||species==="lion"){
        const earSize=species==="bear"?.2:.16;
        ear(-.43,.91,0,earSize,earSize,.14);ear(.43,.91,0,earSize,earSize,.14);
      }else if(species==="bird"){
        sphere(root,"beak",[0,.48,.53],[.16,.13,.22],mat("#e9a83b"));
        sphere(root,"wingL",[-.48,-.25,.04],[.18,.38,.18],body);sphere(root,"wingR",[.48,-.25,.04],[.18,.38,.18],body);
      }
      if(species!=="bird"){
        sphere(root,"muzzle",[0,.39,.43],[.27,.19,.18],mat(species==="fox"?"#f3d6b0":"#eee0d0"));
        sphere(root,"nose",[0,.48,.59],[.09,.065,.05],nose);
        sphere(root,"mouth",[0,.29,.57],[.12,.025,.025],dark);
        eye(-.2);eye(.2);
      }else{eye(-.2);eye(.2)}
      if(species==="lion")sphere(root,"mane",[0,.55,-.12],[.72,.68,.35],mat("#b66d2e"));
      if(species==="dog")sphere(root,"floppyEarL",[-.48,.62,.03],[.18,.34,.15],animalColor),sphere(root,"floppyEarR",[.48,.62,.03],[.18,.34,.15],animalColor);
      if(species!=="bird"&&species!=="rabbit"){
        parts.tail=sphere(root,"tail",[0,-.55,-.48],[.13,.42,.13],body);parts.tail.rotation.x=-.8;
      }
      if(species==="fox")sphere(root,"tailTip",[0,-.86,-.73],[.17,.18,.17],mat("#f5eee4"));
    }
    const armMat=species==="human"?skin:body,legMat=species==="human"?dark:body;
    parts.leftArm=limb(root,"leftArm",[-.48,-.1,0],[-.72,-.72,0],.13,armMat);
    parts.rightArm=limb(root,"rightArm",[.48,-.1,0],[.72,-.72,0],.13,armMat);
    parts.leftLeg=limb(root,"leftLeg",[-.2,-.82,0],[-.23,-1.2,.02],.16,legMat);
    parts.rightLeg=limb(root,"rightLeg",[.2,-.82,0],[.23,-1.2,.02],.16,legMat);
    if(species==="rabbit"){parts.earL=root.children.find(x=>x.name==="ear");}
    if(identity.accessory==="glasses"){const frame=mat("#25283a");const g1=new THREE.Mesh(new THREE.TorusGeometry(.13,.018,8,24),frame);g1.position.set(-.19,.68,.5);root.add(g1);const g2=g1.clone();g2.position.x=.19;root.add(g2);limb(root,"glassesBridge",[-.06,.68,.5],[.06,.68,.5],.018,frame)}
    if(identity.accessory==="cap"||identity.accessory==="crown"){const hat=mat(identity.accessory==="cap"?"#29243f":"#e7b84f");sphere(root,"headwear",[0,1.12,0],[.48,.12,.43],hat);if(identity.accessory==="crown"){for(let i=-2;i<=2;i++)sphere(root,"crownPoint",[i*.16,1.29,0],[.055,.13,.055],hat)}}
    if(identity.accessory==="scarf")sphere(root,"scarf",[0,.2,.02],[.34,.12,.36],mat("#e96caa"));
    if(identity.accessory==="earrings"){sphere(root,"earringL",[-.48,.47,.42],[.045,.09,.045],mat("#e9c46a"));sphere(root,"earringR",[.48,.47,.42],[.045,.09,.045],mat("#e9c46a"))}
    const label=new THREE.Mesh(new THREE.BoxGeometry(.6,.08,.06),mat("#e9d9ff"));label.position.set(0,1.42,0);root.add(label);scene.add(root);
  }
  function resize(){if(!renderer)return;const c=$("d3Canvas");const w=c.clientWidth,h=c.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
  function animate(t=0){raf=requestAnimationFrame(animate);if(!renderer)return;const motion=$("d3Motion")?.value||"idle",time=t*.001; if(root){root.rotation.y=angle;root.position.y=motion==="walk"?Math.abs(Math.sin(time*7))*.09:Math.sin(time*2)*.025;if(parts.tail)parts.tail.rotation.x=-.8+Math.sin(time*5)*.22;
      if(parts.rightArm){parts.rightArm.rotation.z=motion==="wave"?Math.sin(time*6)*.75:motion==="dance"?Math.sin(time*5)*.8:motion==="walk"?Math.sin(time*7)*.4:0;parts.leftArm.rotation.z=motion==="dance"?-Math.sin(time*5)*.8:motion==="walk"?-Math.sin(time*7)*.4:0;parts.leftLeg.rotation.x=motion==="walk"?Math.sin(time*7)*.55:motion==="dance"?Math.sin(time*5)*.35:0;parts.rightLeg.rotation.x=motion==="walk"?-Math.sin(time*7)*.55:motion==="dance"?-Math.sin(time*5)*.35:0}}
      renderer.render(scene,camera)}
  function renderLibrary(){const host=$("d3SavedList"),items=readLibrary();if(!items.length){host.textContent="No saved characters yet.";return}host.innerHTML=items.map(c=>'<div class="d3-saved"><span><b>'+esc(c.name)+'</b> · '+esc(c.species)+' · '+esc(c.face)+' face</span><span><button data-load="'+esc(c.id)+'">Load</button> <button data-use="'+esc(c.id)+'">Use</button> <button data-del="'+esc(c.id)+'">Delete</button></span></div>').join("");}
  function applyCharacter(c){$("d3Name").value=c.name;$("d3Species").value=c.species;$("d3Style").value=c.style;$("d3Skin").value=c.skin;$("d3Color").value=c.color;$("d3Face").value=c.face||"oval";$("d3Eyes").value=c.eyes||"round";$("d3Hair").value=c.hair||"curly";$("d3Accessory").value=c.accessory||"none";identity={...identity,seed:c.seed||Date.now(),face:c.face,eyes:c.eyes,hair:c.hair,accessory:c.accessory};if(THREE)build();say(c.name+" loaded. Huyu ni character design wake wa kipekee.");}
  function useInMovie(c){const field=document.getElementById("dmCharacters");if(!field){say("Movie Studio haijapakiwa. Fungua Movie Studio kwanza.");return}const line="\\n\\n[ORIGINAL 3D CHARACTER — "+c.name+"] ID: "+c.id+". "+c.description+" Species: "+c.species+". Visual identity must not be merged with or copied from another character.";field.value=(field.value.trim()?field.value.trim()+"\\n":"")+line;close();document.getElementById("movieStudioButton")?.click();say(c.name+" ameongezwa kwenye Movie Studio character list.");}
  $("d3SavedList").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const items=readLibrary(),id=b.dataset.load||b.dataset.use||b.dataset.del,c=items.find(x=>x.id===id);if(b.dataset.load&&c)applyCharacter(c);if(b.dataset.use&&c)useInMovie(c);if(b.dataset.del){writeLibrary(items.filter(x=>x.id!==id));renderLibrary();say("Character deleted from this device.");}});
  $("d3Build").onclick=()=>{if(!THREE){say("Subiri 3D library ipakie.");return}build();say(($("d3Name").value.trim()||"Character")+" ameundwa kwenye 3D preview.")};
  $("d3Unique").onclick=()=>{const pick=a=>a[Math.floor(Math.random()*a.length)];$("d3Face").value=pick(["oval","round","square","heart","long"]);$("d3Eyes").value=pick(["round","wide","narrow","sleepy"]);$("d3Hair").value=pick(["curly","short","spiky","long","bald"]);$("d3Accessory").value=pick(["none","glasses","cap","earrings","scarf","crown"]);identity.seed=Math.floor(Math.random()*1e9);if(THREE)build();say("Unique face combination generated. Unaweza kubadilisha details kisha Save.");};
  $("d3Save").onclick=()=>{const c=currentCharacter(),items=readLibrary();if(items.some(x=>x.name.toLowerCase()===c.name.toLowerCase()))c.name+=" "+(items.length+1);items.push(c);try{writeLibrary(items);renderLibrary();say(c.name+" saved locally on this device.");}catch(e){say("Could not save: device storage may be full.");}};
  $("d3Use").onclick=()=>useInMovie(currentCharacter());
  $("d3Species").onchange=()=>{if(THREE)build();say("Character type: "+$("d3Species").selectedOptions[0].textContent)};
  $("d3Skin").onchange=()=>{if(THREE)build()};["d3Face","d3Eyes","d3Hair","d3Accessory"].forEach(id=>$(id).onchange=()=>{if(THREE)build()});$("d3Style").onchange=()=>{if(THREE)build()};$("d3Color").onchange=()=>{if(THREE)build()};$("d3Motion").onchange=()=>say("Animation preview: "+$("d3Motion").selectedOptions[0].textContent);
  $("d3Reset").onclick=()=>{angle=0;zoom=5.6;if(camera)camera.position.set(0,1.1,zoom);say("View reset.")};
  renderLibrary();
  window.addEventListener("beforeunload",()=>cancelAnimationFrame(raf));
})();