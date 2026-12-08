(() => {
  "use strict";
  const STYLE = document.createElement("style");
  STYLE.textContent = `
  #dripsMovieOverlay{position:fixed;inset:0;z-index:1000;background:#050713f2;display:none;align-items:center;justify-content:center;padding:12px}
  #dripsMovieOverlay.open{display:flex}
  .dm-panel{width:min(1180px,100%);height:min(96dvh,980px);overflow:auto;background:#10172a;border:1px solid #343b59;border-radius:18px;color:#f5f5ff;padding:clamp(13px,2.4vw,25px)}
  .dm-head{display:flex;justify-content:space-between;align-items:center;gap:12px;border-bottom:1px solid #2b3450;padding-bottom:13px}
  .dm-head h2{font-size:19px;margin:0}.dm-head p{font-size:11px;color:#a5aec8;margin:5px 0 0}
  .dm-close,.dm-btn{border:1px solid #454d6b;background:#202943;color:#fff;border-radius:9px;padding:9px 12px;cursor:pointer}
  .dm-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:11px;margin-top:15px}
  .dm-field{display:flex;flex-direction:column;gap:6px}.dm-field.full{grid-column:1/-1}
  .dm-field label{font-size:10px;color:#bdc4d9;font-weight:700;letter-spacing:.4px}
  .dm-field input,.dm-field textarea,.dm-field select{width:100%;background:#090f20;color:#fff;border:1px solid #343d5c;border-radius:9px;padding:10px;font:inherit;font-size:12px;outline:none}
  .dm-field textarea{min-height:76px;resize:vertical}
  .dm-preview{margin-top:14px;background:#080d1a;border:1px solid #303957;border-radius:13px;overflow:hidden}
  .dm-canvas-wrap{position:relative;background:#080d1a}
  #dmCanvas{display:block;width:100%;height:auto;aspect-ratio:16/9}
  .dm-controls{display:flex;gap:8px;flex-wrap:wrap;padding:10px;align-items:center}
  .dm-primary{background:#806be7;border-color:#806be7;font-weight:700}.dm-btn:disabled{opacity:.45;cursor:not-allowed}
  .dm-status{font-size:11px;color:#c2c8dd;min-height:18px;padding:0 11px 10px;white-space:pre-wrap}
  .dm-meter{height:5px;background:#202943;margin:0 10px 10px;border-radius:9px;overflow:hidden}.dm-meter span{display:block;height:100%;width:0;background:#9b85ff}
  .dm-note{font-size:10px;color:#98a2bd;line-height:1.55;margin-top:11px}
  .dm-pill{font-size:10px;color:#c7baff;border:1px solid #54468c;border-radius:20px;padding:5px 8px}
  @media(max-width:650px){.dm-grid{grid-template-columns:1fr}.dm-field.full{grid-column:auto}.dm-panel{height:98dvh}.dm-head h2{font-size:16px}}
  `;
  document.head.appendChild(STYLE);
  const overlay=document.createElement("div");
  overlay.id="dripsMovieOverlay";
  overlay.innerHTML=`
    <section class="dm-panel" role="dialog" aria-modal="true" aria-label="2D Animation Studio">
      <div class="dm-head"><div><h2>🎞️ DRIPSCALLION — 2D ANIMATION STUDIO</h2><p>Cinematic 2D scenes · detailed characters and animals · continuous movement</p></div><button class="dm-close" id="dmClose" type="button">✕</button></div>
      <div class="dm-grid">
        <div class="dm-field full"><label for="dmIdea">STORY / WHAT SHOULD HAPPEN?</label><textarea id="dmIdea" placeholder="Example: Two friends travel from Machakos to a waterfall, cross a forest, help a lost animal and reach home at sunset. Describe the actions and ending."></textarea></div>
        <div class="dm-field"><label for="dmGenre">STORY MOOD</label><select id="dmGenre"><option>Adventure</option><option>Comedy</option><option>Fantasy</option><option>Everyday life</option><option>Nature journey</option><option>Mystery</option><option>Music and dance</option></select></div>
        <div class="dm-field"><label for="dmDuration">VIDEO LENGTH</label><select id="dmDuration"><option value="60">1 minute</option><option value="180">3 minutes</option><option value="300" selected>5 minutes</option><option value="600">10 minutes</option><option value="900">15 minutes</option><option value="1800">30 minutes</option><option value="3600">60 minutes</option></select></div>
        <div class="dm-field"><label for="dmLanguage">STORY LANGUAGE</label><select id="dmLanguage"><option>Multilingual</option><option>English</option><option>Kiswahili</option><option>Kenyan Sheng</option><option>English and Kiswahili</option></select></div>
        <div class="dm-field"><label for="dmSetting">WORLD / LOCATION</label><input id="dmSetting" placeholder="Kenya, Machakos, forest, fantasy world..."></div>
        <div class="dm-field"><label for="dmCharacters">CHARACTERS</label><input id="dmCharacters" placeholder="Two friends, a dog, a bird..."></div>
        <div class="dm-field"><label for="dmArt">2D ART STYLE</label><select id="dmArt"><option selected>Cinematic detailed 2D</option><option>Hand-drawn animation</option><option>Anime-inspired 2D</option><option>Graphic novel</option></select></div>
      </div>
      <div class="dm-preview">
        <div class="dm-canvas-wrap"><canvas id="dmCanvas" width="960" height="540" aria-label="Live 2D animation preview"></canvas></div>
        <div class="dm-controls">
          <button class="dm-btn dm-primary" id="dmCreate" type="button">Create 2D story</button>
          <button class="dm-btn" id="dmPlay" type="button" disabled>▶ Play preview</button>
          <button class="dm-btn" id="dmPause" type="button" disabled>Ⅱ Pause</button>
          <button class="dm-btn" id="dmExport" type="button" disabled>Export video (WebM)</button>
          <span class="dm-pill" id="dmSceneLabel">Ready</span>
        </div>
        <div class="dm-meter"><span id="dmProgress"></span></div>
        <div class="dm-status" id="dmStatus" role="status">Andika wazo la story kisha bonyeza Create 2D story. Preview itaanza kuonyesha vitendo vinavyoendelea.</div>
      </div>
      <p class="dm-note">Hii ni renderer ya 2D inayochora na kuhuisha wahusika na mazingira kwenye browser; haihitaji GPU ya ziada wala huduma ya kulipia. Video hutengenezwa kwenye kifaa chako kwa kurekodi animation inayoendelea. Video ndefu hutumia RAM na nafasi ya kifaa; anza na dakika 1–5. Export inapatikana kwenye browser zinazounga mkono WebM.</p>
    </section>`;
  document.body.appendChild(overlay);
  const $=id=>overlay.querySelector("#"+id);
  const canvas=$("dmCanvas"),ctx=canvas.getContext("2d");
  const state={scenes:[],playing:false,created:false,start:0,elapsed:0,duration:300,raf:0,recorder:null,chunks:[],stream:null,exporting:false};
  const W=960,H=540;
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0};
  function makeScenes(idea,setting,genre){
    const words=(idea||"").trim().split(/(?<=[.!?])\\s+/).filter(Boolean);
    const places=["The journey begins","Across the open land","Into the green forest","Beside the flowing river","A new challenge appears","The journey reaches its ending"];
    const actions=["walk","run","look","cross","help","celebrate"];
    const seed=hash(idea+"|"+setting+"|"+genre);
    return places.map((name,i)=>({title:words[i]||name,action:actions[i],place:i,seed:(seed+i*7919)>>>0}));
  }
  function sky(t,scene){
    const palettes=[["#78b8e8","#f7d7a0"],["#65a9db","#e6d49c"],["#6da9c0","#d6e8b4"],["#66b9d0","#f4d9a0"],["#8aa5d2","#f3c7a1"],["#263a66","#ef9e85"]];
    const p=palettes[scene.place%palettes.length],g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,p[0]);g.addColorStop(1,p[1]);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    const sunX=790-((t*.5)%1050);ctx.fillStyle="#ffe6a4";ctx.beginPath();ctx.arc((sunX+1100)%1100-70,105,42,0,Math.PI*2);ctx.fill();
    for(let i=0;i<5;i++){const x=((i*245-t*17)%1120+1120)%1120-80,y=65+(i%3)*45;ctx.fillStyle="#ffffff55";ctx.beginPath();ctx.ellipse(x,y,48,13,0,0,Math.PI*2);ctx.ellipse(x+25,y-7,32,15,0,0,Math.PI*2);ctx.ellipse(x+49,y,40,12,0,0,Math.PI*2);ctx.fill();}
  }
  function landscape(t,scene){
    const k=scene.place%6;
    ctx.fillStyle=k===2?"#426b51":k===3?"#527f78":k===5?"#25354c":"#718e62";
    ctx.beginPath();ctx.moveTo(0,320);
    for(let x=0;x<=W;x+=80)ctx.lineTo(x,270+Math.sin(x*.012+k)*35+Math.sin(x*.025)*12);
    ctx.lineTo(W,H);ctx.lineTo(0,H);ctx.fill();
    if(k===3){ctx.fillStyle="#58b8d2";ctx.beginPath();ctx.moveTo(0,370);ctx.quadraticCurveTo(260,315,500,390);ctx.quadraticCurveTo(730,465,960,350);ctx.lineTo(960,540);ctx.lineTo(0,540);ctx.fill();ctx.strokeStyle="#b9f0ef";ctx.lineWidth=5;for(let i=0;i<7;i++){let x=(i*157+t*22)%1000;ctx.beginPath();ctx.moveTo(x,430+(i%3)*22);ctx.lineTo(x+55,425+(i%3)*22);ctx.stroke();}}
    else {ctx.fillStyle=k===2?"#315d43":k===5?"#1d2b3e":"#887451";ctx.fillRect(0,390,W,150);}
    for(let i=0;i<12;i++){const x=((i*103-t*(k===2?12:4))%1100+1100)%1100-70,y=260+(i%4)*25; if(k===2||k===1){ctx.fillStyle="#594735";ctx.fillRect(x+17,y,12,105);ctx.fillStyle=k===5?"#273e39":"#286447";ctx.beginPath();ctx.arc(x+23,y,43,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.arc(x,y+22,30,0,Math.PI*2);ctx.arc(x+46,y+20,32,0,Math.PI*2);ctx.fill();}else if(k===0||k===4){ctx.fillStyle="#b68a5d";ctx.fillRect(x,y,45,120);ctx.fillStyle="#e3c89b";ctx.beginPath();ctx.moveTo(x-12,y);ctx.lineTo(x+22,y-45);ctx.lineTo(x+57,y);ctx.fill();ctx.fillStyle="#6a4937";ctx.fillRect(x+8,y+44,12,30);}}
  }
  function person(x,y,t,color,scale,phase,action){
    ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
    const stride=Math.sin(t*(action==="run"?10:6)+phase),lift=action==="run"?Math.max(0,Math.cos(t*10+phase))*9:Math.max(0,Math.sin(t*3+phase))*3,legA=stride*23,legB=-stride*23,armA=-stride*17,armB=stride*17;
    ctx.fillStyle="#17202a55";ctx.beginPath();ctx.ellipse(4,116,34,7,0,0,Math.PI*2);ctx.fill();
    function limb(p,w,c){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineCap="round";ctx.lineJoin="round";ctx.beginPath();ctx.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++)ctx.lineTo(p[i][0],p[i][1]);ctx.stroke();}
    limb([[-9,48-lift],[-13+legA*.45,78-lift],[-17+legA,104-lift]],11,"#30313b");
    limb([[9,48-lift],[13+legB*.45,78-lift],[18+legB,104-lift]],11,"#30313b");
    limb([[-17+legA,104-lift],[-4+legA,107-lift]],8,"#242a36");limb([[18+legB,104-lift],[32+legB,107-lift]],8,"#242a36");
    ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(-17,2-lift);ctx.quadraticCurveTo(-26,5-lift,-27,19-lift);ctx.lineTo(-22,54-lift);ctx.quadraticCurveTo(0,62-lift,23,53-lift);ctx.lineTo(27,17-lift);ctx.quadraticCurveTo(24,4-lift,15,2-lift);ctx.closePath();ctx.fill();
    ctx.strokeStyle="#ffffff45";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-8,12-lift);ctx.quadraticCurveTo(-3,29-lift,-9,48-lift);ctx.moveTo(9,15-lift);ctx.lineTo(14,44-lift);ctx.stroke();
    limb([[-22,13-lift],[-29+armA*.5,34-lift],[-31+armA,47-lift]],8,"#8c5947");limb([[22,13-lift],[29+armB*.5,34-lift],[31+armB,47-lift]],8,"#8c5947");
    ctx.fillStyle="#a96e56";for(const q of [[-31+armA,47-lift],[31+armB,47-lift]]){ctx.beginPath();ctx.arc(q[0],q[1],5,0,Math.PI*2);ctx.fill();}
    ctx.fillStyle="#8e5947";ctx.fillRect(-6,-7-lift,12,15);ctx.fillStyle="#a96b52";ctx.beginPath();ctx.ellipse(0,-23-lift,19,24,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle="#6c4035";ctx.beginPath();ctx.arc(-19,-24-lift,4,0,Math.PI*2);ctx.arc(19,-24-lift,4,0,Math.PI*2);ctx.fill();
    ctx.fillStyle="#241f28";ctx.beginPath();ctx.moveTo(-19,-28-lift);ctx.quadraticCurveTo(-22,-54-lift,2,-51-lift);ctx.quadraticCurveTo(23,-48-lift,20,-26-lift);ctx.lineTo(12,-32-lift);ctx.quadraticCurveTo(-2,-36-lift,-19,-28-lift);ctx.fill();
    ctx.strokeStyle="#392a29";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(2,-31-lift);ctx.lineTo(10,-32-lift);ctx.stroke();ctx.fillStyle="#fff";ctx.beginPath();ctx.ellipse(8,-25-lift,4,3.2,0,0,Math.PI*2);ctx.fill();ctx.fillStyle="#211d22";ctx.beginPath();ctx.arc(9,-25-lift,1.8,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle="#694034";ctx.lineWidth=1.8;ctx.beginPath();ctx.moveTo(4,-13-lift);ctx.quadraticCurveTo(10,-9-lift,14,-14-lift);ctx.stroke();ctx.restore();
  }
  function animal(x,y,t){
    ctx.save();ctx.translate(x,y+Math.sin(t*5)*2);ctx.strokeStyle="#815735";ctx.lineWidth=6;ctx.lineCap="round";
    ctx.beginPath();ctx.moveTo(-20,8);ctx.lineTo(-24,29);ctx.moveTo(-5,10);ctx.lineTo(-6,30);ctx.moveTo(17,8);ctx.lineTo(20,29);ctx.moveTo(29,5);ctx.lineTo(34,27);ctx.stroke();
    ctx.fillStyle="#b97c43";ctx.beginPath();ctx.ellipse(0,0,34,18,-.05,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.arc(27,-13,15,0,Math.PI*2);ctx.fill();
    ctx.beginPath();ctx.moveTo(18,-23);ctx.quadraticCurveTo(8,-42,24,-34);ctx.lineTo(29,-22);ctx.fill();ctx.beginPath();ctx.moveTo(31,-24);ctx.quadraticCurveTo(42,-42,45,-28);ctx.lineTo(40,-17);ctx.fill();
    ctx.fillStyle="#e0b17b";ctx.beginPath();ctx.ellipse(39,-8,9,6,.2,0,Math.PI*2);ctx.fill();ctx.fillStyle="#211d22";ctx.beginPath();ctx.arc(32,-16,2.5,0,Math.PI*2);ctx.arc(46,-8,2,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle="#6b4531";ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(-32,-4);ctx.quadraticCurveTo(-48,-17,-43,-28);ctx.stroke();ctx.restore();
  }
  function draw(t){
    const total=state.duration,sceneIndex=Math.min(5,Math.floor((t/total)*6)),scene=state.scenes[sceneIndex]||{place:0,title:"Your story",seed:0};
    sky(t,scene);landscape(t,scene);
    const travel=(t*34)%1160,baseX=120+(travel%680);
    person(baseX,365,t,"#6f55c8",1.12,0);
    person(baseX-95,383,t,"#d46c54",.88,2.2);
    if((scene.seed%3)!==1||$("dmCharacters").value.toLowerCase().includes("dog"))animal(680+Math.sin(t*1.4)*80,420,t);
    // Action props and motion cues
    ctx.fillStyle="#f7e3ad";ctx.font="bold 18px Inter,Arial";ctx.fillText(scene.title.slice(0,76),35,42);
    if(sceneIndex===1){for(let i=0;i<4;i++){const x=(i*210+t*90)%1000;ctx.strokeStyle="#e8e0c5";ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(x,440);ctx.lineTo(x+32,435);ctx.stroke();}}
    if(sceneIndex===4){ctx.fillStyle="#e5c18c";ctx.beginPath();ctx.arc(520+Math.sin(t*2)*28,355,17,0,Math.PI*2);ctx.fill();ctx.fillStyle="#fff4d8";ctx.fillRect(505+Math.sin(t*2)*28,376,30,5);}
    ctx.fillStyle="#07101dcc";ctx.fillRect(0,475,W,65);
    ctx.fillStyle="#fff";ctx.font="600 17px Inter,Arial";ctx.fillText("SCENE "+(sceneIndex+1)+" / 6",28,501);
    ctx.font="13px Inter,Arial";ctx.fillStyle="#d8def0";ctx.fillText((scene.action.toUpperCase()+" — "+(scene.title||"")).slice(0,100),28,524);
    $("dmSceneLabel").textContent="Scene "+(sceneIndex+1)+" of 6";
    $("dmProgress").style.width=(100*t/total)+"%";
  }
  function loop(now){if(!state.playing)return;if(!state.start)state.start=now-state.elapsed*1000;state.elapsed=(now-state.start)/1000;draw(state.elapsed);if(state.elapsed>=state.duration){state.playing=false;state.elapsed=state.duration;cancelAnimationFrame(state.raf);$("dmStatus").textContent="Preview imekamilika. Unaweza kuanza tena au ku-export video."; $("dmPlay").disabled=false;$("dmPause").disabled=true;return;}state.raf=requestAnimationFrame(loop);}
  function play(){if(!state.created)return;state.playing=true;state.start=0;$("dmPlay").disabled=true;$("dmPause").disabled=false;state.raf=requestAnimationFrame(loop);}
  function pause(){state.playing=false;cancelAnimationFrame(state.raf);$("dmPlay").disabled=false;$("dmPause").disabled=true;}
  $("dmCreate").addEventListener("click",()=>{
    const idea=$("dmIdea").value.trim();if(!idea){$("dmStatus").textContent="Andika story idea kwanza.";return;}
    pause();state.duration=Number($("dmDuration").value)||300;state.elapsed=0;state.start=0;
    state.scenes=makeScenes(idea,$("dmSetting").value,$("dmGenre").value);state.created=true;
    draw(0);$("dmPlay").disabled=false;$("dmPause").disabled=true;$("dmExport").disabled=false;
    $("dmStatus").textContent="Story imeundwa kuwa scenes 6 zenye movement. Bonyeza Play preview au Export video.";
  });
  $("dmPlay").addEventListener("click",()=>{if(state.elapsed>=state.duration)state.elapsed=0;play();});
  $("dmPause").addEventListener("click",pause);
  $("dmExport").addEventListener("click",async()=>{
    if(!state.created||state.exporting)return;
    if(!canvas.captureStream||!window.MediaRecorder){$("dmStatus").textContent="Browser hii haiungi mkono WebM recording. Jaribu Chrome au Edge ya sasa.";return;}
    state.exporting=true;$("dmExport").disabled=true;$("dmPlay").disabled=true;$("dmStatus").textContent="Inarekodi animation sasa. Usifunge tab mpaka export imalizike.";
    try{
      const stream=canvas.captureStream(24);const mime=["video/webm;codecs=vp9","video/webm;codecs=vp8","video/webm"].find(m=>MediaRecorder.isTypeSupported(m))||"";
      const recorder=new MediaRecorder(stream,mime?{mimeType:mime,videoBitsPerSecond:1800000}:undefined);
      state.chunks=[];state.recorder=recorder;
      recorder.ondataavailable=e=>{if(e.data&&e.data.size)state.chunks.push(e.data);};
      recorder.onerror=()=>{$("dmStatus").textContent="Recording imeshindwa. Jaribu video fupi zaidi.";state.exporting=false;$("dmExport").disabled=false;};
      recorder.onstop=()=>{
        const blob=new Blob(state.chunks,{type:"video/webm"}),url=URL.createObjectURL(blob),a=document.createElement("a");
        a.href=url;a.download="dripscallion-2d-animation.webm";document.body.appendChild(a);a.click();a.remove();
        setTimeout(()=>URL.revokeObjectURL(url),60000);stream.getTracks().forEach(track=>track.stop());
        state.exporting=false;$("dmExport").disabled=false;$("dmPlay").disabled=false;
        $("dmStatus").textContent="Video imetengenezwa na download imeanzishwa. Ukubwa: "+(blob.size/1048576).toFixed(1)+" MB.";
      };
      recorder.start(1000);state.elapsed=0;state.start=0;state.playing=true;
      const recordLoop=now=>{if(!state.playing)return;if(!state.start)state.start=now;state.elapsed=(now-state.start)/1000;draw(state.elapsed);if(state.elapsed>=state.duration){state.playing=false;recorder.stop();return;}state.raf=requestAnimationFrame(recordLoop);};
      state.raf=requestAnimationFrame(recordLoop);
    }catch(err){state.exporting=false;$("dmExport").disabled=false;$("dmStatus").textContent="Imeshindikana kuanza recording: "+(err.message||err);}
  });
  $("dmClose").addEventListener("click",()=>{pause();overlay.classList.remove("open");});
  overlay.addEventListener("click",e=>{if(e.target===overlay){pause();overlay.classList.remove("open");}});
  const open=()=>{overlay.classList.add("open");if(!state.created){ctx.fillStyle="#111a2e";ctx.fillRect(0,0,W,H);ctx.fillStyle="#f4f0ff";ctx.textAlign="center";ctx.font="bold 28px Inter,Arial";ctx.fillText("DRIPSCALLION 2D ANIMATION",W/2,245);ctx.font="16px Inter,Arial";ctx.fillStyle="#b8c2df";ctx.fillText("Create a story to begin the animation",W/2,282);ctx.textAlign="left";}};
  document.addEventListener("DOMContentLoaded",()=>{const button=document.getElementById("movieStudioButton");if(button)button.addEventListener("click",open);});
  if(document.readyState!=="loading"){const button=document.getElementById("movieStudioButton");if(button)button.addEventListener("click",open);}
})();