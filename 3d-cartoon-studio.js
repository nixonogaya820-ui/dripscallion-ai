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
  .d3-actions{display:flex;gap:8px;flex-wrap:wrap}.d3-status{font-size:11px;color:#bfc8e0;min-height:18px}.d3-disclaimer{margin-top:12px;padding:10px;background:#0b1121;border-radius:9px}
  @media(max-width:700px){.d3-layout{grid-template-columns:1fr}#d3Canvas{height:330px}}
  `;
  document.head.appendChild(style);
  const overlay=document.createElement("div");overlay.id="drips3DOverlay";
  overlay.innerHTML=`<section class="d3-panel" role="dialog" aria-modal="true" aria-label="DRIPSCALLION 3D Cartoon Studio">
    <div class="d3-head"><div><h2>🧊 DRIPSCALLION 3D CARTOON STUDIO</h2><div class="d3-muted">Procedural 3D character preview and simple motion sandbox</div></div><button class="d3-close" id="d3Close">✕</button></div>
    <div class="d3-layout"><div><canvas id="d3Canvas" aria-label="Interactive 3D cartoon character preview"></canvas><div class="d3-muted" style="margin-top:7px">Drag to rotate the view • Scroll to zoom</div></div>
    <div class="d3-controls">
      <div class="d3-field"><label for="d3Name">CHARACTER NAME</label><input id="d3Name" maxlength="32" value="Scalli"/></div>
      <div class="d3-field"><label for="d3Style">CHARACTER STYLE</label><select id="d3Style"><option value="friendly">Friendly cartoon</option><option value="hero">Adventure hero</option><option value="robot">Cute robot</option></select></div>
      <div class="d3-field"><label for="d3Color">BODY COLOR</label><select id="d3Color"><option value="#8b75ed">Purple</option><option value="#e96caa">Pink</option><option value="#4f9bd8">Blue</option><option value="#e4a84e">Gold</option><option value="#64b78d">Green</option></select></div>
      <div class="d3-field"><label for="d3Motion">ANIMATION PREVIEW</label><select id="d3Motion"><option value="idle">Idle / breathing</option><option value="wave">Wave hello</option><option value="walk">Walk in place</option><option value="dance">Dance</option></select></div>
      <div class="d3-actions"><button class="d3-btn d3-primary" id="d3Build">Build character</button><button class="d3-btn" id="d3Reset">Reset view</button></div>
      <div class="d3-status" id="d3Status" aria-live="polite">Preparing 3D preview…</div>
      <div class="d3-disclaimer d3-muted">This first module creates a live 3D preview using procedural shapes. Character photo generation, custom rigged models, dialogue lip-sync and final MP4 rendering are not connected yet.</div>
    </div></div></section>`;
  document.body.appendChild(overlay);
  let THREE=null,renderer=null,scene=null,camera=null,root=null,parts={},raf=0,drag=null,angle=0,zoom=5.6,start=0;
  const $=id=>document.getElementById(id);
  function say(v){$("d3Status").textContent=v}
  function show(){overlay.classList.add("open");if(!renderer)init3D();else resize()}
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
    }catch(e){say("3D library haijapakia. Angalia internet kisha fungua tena. "+e.message)}
  }
  function mat(color,roughness=.72){return new THREE.MeshStandardMaterial({color,roughness})}
  function sphere(parent,name,pos,scale,material){const m=new THREE.Mesh(new THREE.SphereGeometry(1,24,18),material);m.name=name;m.position.set(...pos);m.scale.set(...scale);parent.add(m);return m}
  function limb(parent,name,a,b,r,material){const v1=new THREE.Vector3(...a),v2=new THREE.Vector3(...b),d=new THREE.Vector3().subVectors(v2,v1);const m=new THREE.Mesh(new THREE.CylinderGeometry(r*.78,r,d.length(),12),material);m.position.copy(v1).add(v2).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());m.name=name;parent.add(m);return m}
  function build(){
    if(!THREE||!scene)return;if(root)scene.remove(root);root=new THREE.Group();parts={};const style=$("d3Style").value,color=$("d3Color").value,body=mat(color),skin=mat(style==="robot"?"#b9c9df":"#dba77f"),dark=mat("#20243b"),white=mat("#ffffff"),black=mat("#171827");
    if(style==="robot"){
      sphere(root,"body",[0,-.35,0],[.58,.66,.38],body);sphere(root,"head",[0,.62,0],[.57,.52,.48],mat("#aebbd2"));sphere(root,"visor",[0,.68,.405],[.39,.2,.08],dark);
      sphere(root,"eyeL",[-.16,.69,.48],[.055,.07,.035],mat("#74e3ff"));sphere(root,"eyeR",[.16,.69,.48],[.055,.07,.035],mat("#74e3ff"));
      sphere(root,"antenna",[0,1.2,0],[.06,.16,.06],body);
    }else{
      sphere(root,"body",[0,-.32,0],[.48,.67,.34],body);sphere(root,"head",[0,.65,0],[.56,.56,.48],skin);
      sphere(root,"hair",[0,1.02,-.05],[.57,.27,.49],dark);sphere(root,"eyeL",[-.19,.68,.414],[.065,.09,.04],black);sphere(root,"eyeR",[.19,.68,.414],[.065,.09,.04],black);
      sphere(root,"shineL",[-.205,.71,.45],[.018,.025,.012],white);sphere(root,"shineR",[.175,.71,.45],[.018,.025,.012],white);
      sphere(root,"smile",[0,.43,.455],[.13,.035,.025],mat("#7b3548"));
    }
    parts.leftArm=limb(root,"leftArm",[-.48,-.1,0],[-.72,-.72,0],.13,skin);parts.rightArm=limb(root,"rightArm",[.48,-.1,0],[.72,-.72,0],.13,skin);
    parts.leftLeg=limb(root,"leftLeg",[-.2,-.82,0],[-.23,-1.2,.02],.16,dark);parts.rightLeg=limb(root,"rightLeg",[.2,-.82,0],[.23,-1.2,.02],.16,dark);
    const label=new THREE.Mesh(new THREE.BoxGeometry(.6,.08,.06),mat("#e9d9ff"));label.position.set(0,1.36,0);root.add(label);scene.add(root);
    $("d3Name").setAttribute("aria-label","Character name: "+$("d3Name").value);
  }
  function resize(){if(!renderer)return;const c=$("d3Canvas");const w=c.clientWidth,h=c.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
  function animate(t=0){raf=requestAnimationFrame(animate);if(!renderer)return;const motion=$("d3Motion")?.value||"idle",time=t*.001; if(root){root.rotation.y=angle;root.position.y=motion==="walk"?Math.abs(Math.sin(time*7))*.09:Math.sin(time*2)*.025;
      if(parts.rightArm){parts.rightArm.rotation.z=motion==="wave"?Math.sin(time*6)*.75:motion==="dance"?Math.sin(time*5)*.8:motion==="walk"?Math.sin(time*7)*.4:0;parts.leftArm.rotation.z=motion==="dance"?-Math.sin(time*5)*.8:motion==="walk"?-Math.sin(time*7)*.4:0;parts.leftLeg.rotation.x=motion==="walk"?Math.sin(time*7)*.55:motion==="dance"?Math.sin(time*5)*.35:0;parts.rightLeg.rotation.x=motion==="walk"?-Math.sin(time*7)*.55:motion==="dance"?-Math.sin(time*5)*.35:0}}
      renderer.render(scene,camera)}
  $("d3Build").onclick=()=>{if(!THREE){say("Subiri 3D library ipakie.");return}build();say(($("d3Name").value.trim()||"Character")+" ameundwa kwenye 3D preview.")};
  $("d3Style").onchange=()=>{if(THREE)build()};$("d3Color").onchange=()=>{if(THREE)build()};$("d3Motion").onchange=()=>say("Animation preview: "+$("d3Motion").selectedOptions[0].textContent);
  $("d3Reset").onclick=()=>{angle=0;zoom=5.6;if(camera)camera.position.set(0,1.1,zoom);say("View reset.")};
  window.addEventListener("beforeunload",()=>cancelAnimationFrame(raf));
})();