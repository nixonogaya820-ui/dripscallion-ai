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
        <div class="dm-field full"><label for="dmIdea">STORY / WHAT SHOULD HAPPEN?</label><textarea id="dmIdea" placeholder="Kito meets a young lion in the forest, earns its trust, takes it to a river, survives a storm, gets lost, and is guided home by the lion."></textarea></div>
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
          <button class="dm-btn" id="dmExport" type="button" disabled>Export preview (WebM)</button><button class="dm-btn dm-primary" id="dmRenderAI" type="button" disabled>Generate AI 2D video</button>
          <span class="dm-pill" id="dmSceneLabel">Ready</span>
        </div>
        <div class="dm-meter"><span id="dmProgress"></span></div><div id="dmAIResults" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;padding:10px"></div>
        <div class="dm-status" id="dmStatus" role="status">Andika wazo la story kisha bonyeza Create 2D story. Preview itaanza kuonyesha vitendo vinavyoendelea.</div>
      </div>
      <p class="dm-note">Hii ni renderer ya 2D inayochora na kuhuisha wahusika na mazingira kwenye browser; haihitaji GPU ya ziada wala huduma ya kulipia. Video hutengenezwa kwenye kifaa chako kwa kurekodi animation inayoendelea. Video ndefu hutumia RAM na nafasi ya kifaa; anza na dakika 1–5. Export inapatikana kwenye browser zinazounga mkono WebM.</p>
    </section>`;
  document.body.appendChild(overlay);
  const $=id=>overlay.querySelector("#"+id);
  const canvas=$("dmCanvas"),ctx=canvas.getContext("2d");
  const state={scenes:[],playing:false,created:false,start:0,elapsed:0,duration:300,raf:0,recorder:null,chunks:[],stream:null,exporting:false,movieId:"",moviePolling:false};
  const W=960,H=540;
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0};
  function makeScenes(idea,setting,genre){
    const seed=hash(idea+"|"+setting+"|"+genre);
    const animalWords=["lion","simba","dog","puppy","wolf","fox","cat","kitten","elephant","bird","eagle","chicken","hen","cow","goat","sheep","horse","zebra","giraffe","monkey","snake","crocodile","rabbit","mouse","rat","bear","deer","donkey"];
    const humanWords=/\b(boy|girl|man|woman|person|people|child|children|king|queen|farmer|hunter|mother|father|son|daughter|friend|friends|teacher|student|warrior|soldier|he|she|they|him|her|kito|character)\b/i;
    const raw=(idea||"").split(/(?<=[.!?])\s+|\n+/).map(x=>x.trim()).filter(Boolean);
    const sourceSentences=raw.length?raw:[idea.trim()];
    const chunkSize=Math.max(1,Math.ceil(sourceSentences.length/6));
    const sentences=[];for(let i=0;i<sourceSentences.length;i+=chunkSize)sentences.push(sourceSentences.slice(i,i+chunkSize).join(" "));
    return sentences.map((sentence,i)=>{
      const low=sentence.toLowerCase(), animal=animalWords.find(w=>new RegExp("\\b"+w+"\\b","i").test(low));
      let action="stand";
      if(/\b(run|runs|running|chase|chases|chasing|escape|escapes|flee|flees|rush|rushes)\b/i.test(sentence))action="run";
      else if(/\b(walk|walks|walking|travel|travels|journey|journeys|follow|follows|followed)\b/i.test(sentence))action="walk";
      else if(/\b(sit|sits|sitting|kneel|kneels|kneeling|rest|rests|sleep|sleeps)\b/i.test(sentence))action="sit";
      else if(/\b(drink|drinks|drinking|eat|eats|eating|feed|feeds)\b/i.test(sentence))action="eat";
      else if(/\b(swim|swims|swimming|dive|dives|diving)\b/i.test(sentence))action="swim";
      else if(/\b(fly|flies|flying|soar|soars)\b/i.test(sentence))action="fly";
      else if(/\b(dance|dances|dancing|sing|sings|singing)\b/i.test(sentence))action="dance";
      else if(/\b(fight|fights|fighting|attack|attacks|defend|defends)\b/i.test(sentence))action="fight";
      else if(/\b(meet|meets|find|finds|discover|discovers|approach|approaches)\b/i.test(sentence))action="meet";
      else if(/\b(wave|waves|waving|say goodbye|farewell|leave|leaves|return|returns)\b/i.test(sentence))action="farewell";
      const place=/river|lake|waterfall|stream/i.test(sentence)?3:/storm|rain|thunder/i.test(sentence)?4:/forest|jungle|woods|trees/i.test(sentence)?2:/village|home|house|town/i.test(sentence)?5:/mountain|hill|cliff/i.test(sentence)?1:0;
      const title=sentence.split(/\s+/).slice(0,6).join(" ").replace(/[,.!?;:]+$/,"");
      return {title:title||("Scene "+(i+1)),action,place,description:sentence,seed:(seed+i*7919)>>>0,kind:"prompt",hasHuman:humanWords.test(sentence),hasAnimal:!!animal,animal:animal||"",sceneNumber:i+1};
    });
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
  function animal(x,y,t,type="lion",action="walk"){
    ctx.save();ctx.translate(x,y+Math.sin(t*4)*2);const step=Math.sin(t*7);
    ctx.strokeStyle="#69452f";ctx.lineWidth=9;ctx.lineCap="round";
    ctx.beginPath();ctx.moveTo(-25,7);ctx.lineTo(-28+step*5,37);ctx.moveTo(-7,9);ctx.lineTo(-8-step*5,37);ctx.moveTo(17,8);ctx.lineTo(19+step*5,37);ctx.moveTo(32,5);ctx.lineTo(34-step*5,37);ctx.stroke();
    ctx.fillStyle="#b8793f";ctx.beginPath();ctx.ellipse(2,-3,49,25,-.04,0,Math.PI*2);ctx.fill();
    ctx.fillStyle="#8b552f";ctx.beginPath();ctx.arc(40,-18,28,0,Math.PI*2);ctx.fill();
    ctx.fillStyle="#d59a54";ctx.beginPath();ctx.arc(43,-19,19,0,Math.PI*2);ctx.fill();
    ctx.fillStyle="#c58a4b";ctx.beginPath();ctx.ellipse(60,-10,14,11,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle="#f0d0a0";ctx.beginPath();ctx.ellipse(62,-6,8,5,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle="#211b18";ctx.beginPath();ctx.arc(48,-24,3,0,Math.PI*2);ctx.arc(68,-10,2.5,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle="#5c3928";ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(-44,-4);ctx.quadraticCurveTo(-65,-13,-62,-34);ctx.stroke();ctx.fillStyle="#69452f";ctx.beginPath();ctx.arc(-62,-35,5,0,Math.PI*2);ctx.fill();
    ctx.restore();
  }
  function draw(t){
    const total=state.duration,sceneCount=Math.max(1,state.scenes.length),sceneIndex=Math.min(sceneCount-1,Math.floor((t/total)*sceneCount)),scene=state.scenes[sceneIndex]||{place:0,title:"Your story",kind:"prompt",action:"stand"};
    sky(t,scene);landscape(t,scene);
    const progress=(t%(total/6))/(total/6),x=150+progress*400;
    if(scene.kind==="boy-lion"){
      person(x,385,t,"#7450a8",1.08,0,scene.action==="storm"?"run":"walk");
      const lx=scene.action==="meet"?650:scene.action==="approach"?x+135:scene.action==="drink"?560:scene.action==="storm"?x+115:scene.action==="guide"?x+190:700;
      animal(lx,415,t,"lion",scene.action);
      if(scene.action==="drink"){ctx.fillStyle="#58b8d2";ctx.beginPath();ctx.ellipse(650,455,95,18,0,0,Math.PI*2);ctx.fill();}
      if(scene.action==="storm"){ctx.fillStyle="#26364c88";ctx.fillRect(0,0,W,H);for(let i=0;i<55;i++){let rx=(i*83+t*130)%W,ry=(i*47+t*190)%H;ctx.strokeStyle="#d5eaff99";ctx.beginPath();ctx.moveTo(rx,ry);ctx.lineTo(rx-8,ry+18);ctx.stroke();}}
      if(scene.action==="farewell"){ctx.fillStyle="#d8b47a";ctx.fillRect(760,310,95,110);}
    }else{
      const act=scene.action,move=act==="run"||act==="walk"||act==="meet"||act==="farewell"||act==="dance"?"walk":act;
      const actorX=act==="meet"?350:act==="farewell"?260:act==="swim"?470:act==="fly"?480:x;
      if(scene.hasHuman)person(actorX,385,t,"#7450a8",1.08,0,move==="run"?"run":move==="walk"?"walk":"stand");
      if(scene.hasAnimal)animal(scene.hasHuman?actorX+175:actorX,415,t,scene.animal,act);
      if(act==="storm"){ctx.fillStyle="#26364c55";ctx.fillRect(0,0,W,H);for(let i=0;i<55;i++){let rx=(i*83+t*130)%W,ry=(i*47+t*190)%H;ctx.strokeStyle="#d5eaff99";ctx.beginPath();ctx.moveTo(rx,ry);ctx.lineTo(rx-8,ry+18);ctx.stroke();}}
      if(act==="swim"||act==="eat"){ctx.fillStyle="#58b8d288";ctx.beginPath();ctx.ellipse(600,455,120,17,0,0,Math.PI*2);ctx.fill();}
      if(act==="fly"&&scene.hasAnimal){ctx.fillStyle="#fff";ctx.font="bold 26px Arial";ctx.fillText("↗",actorX+40,280);}
    }
    ctx.fillStyle="#f7e3ad";ctx.font="bold 22px Inter,Arial";ctx.fillText(scene.title.slice(0,76),35,42);
    ctx.fillStyle="#fff";ctx.font="15px Inter,Arial";ctx.fillText((scene.description||"").slice(0,105),35,72);
    ctx.fillStyle="#07101dcc";ctx.fillRect(0,475,W,65);ctx.fillStyle="#fff";ctx.font="600 17px Inter,Arial";ctx.fillText("SCENE "+(sceneIndex+1)+" / "+sceneCount,28,501);
    ctx.font="13px Inter,Arial";ctx.fillStyle="#d8def0";ctx.fillText((scene.action.toUpperCase()+" — "+scene.title).slice(0,100),28,524);
    $("dmSceneLabel").textContent="Scene "+(sceneIndex+1)+" of 6";$("dmProgress").style.width=(100*t/total)+"%";
  }
  function loop(now){if(!state.playing)return;if(!state.start)state.start=now-state.elapsed*1000;state.elapsed=(now-state.start)/1000;draw(state.elapsed);if(state.elapsed>=state.duration){state.playing=false;state.elapsed=state.duration;cancelAnimationFrame(state.raf);$("dmStatus").textContent="Preview imekamilika. Unaweza kuanza tena au ku-export video."; $("dmPlay").disabled=false;$("dmPause").disabled=true;return;}state.raf=requestAnimationFrame(loop);}
  function play(){if(!state.created)return;state.playing=true;state.start=0;$("dmPlay").disabled=true;$("dmPause").disabled=false;state.raf=requestAnimationFrame(loop);}
  function pause(){state.playing=false;cancelAnimationFrame(state.raf);$("dmPlay").disabled=false;$("dmPause").disabled=true;}
  $("dmCreate").addEventListener("click",()=>{
    const idea=$("dmIdea").value.trim();if(!idea){$("dmStatus").textContent="Andika story idea kwanza.";return;}
    pause();state.duration=Number($("dmDuration").value)||300;state.elapsed=0;state.start=0;
    state.scenes=makeScenes(idea,$("dmSetting").value,$("dmGenre").value);state.created=true;state.movieId="";$("dmAIResults").innerHTML="";
    $("dmPlay").disabled=true;$("dmPause").disabled=true;$("dmExport").disabled=true;$("dmRenderAI").disabled=false;
    ctx.fillStyle="#080d1a";ctx.fillRect(0,0,W,H);ctx.fillStyle="#f4f0ff";ctx.textAlign="center";ctx.font="bold 24px Inter,Arial";ctx.fillText("YOUR STORY IS READY FOR AI ANIMATION",W/2,245);ctx.font="15px Inter,Arial";ctx.fillStyle="#b8c2df";ctx.fillText(state.scenes.length+" story scenes · AI will animate the written actions",W/2,282);ctx.textAlign="left";
    startAIGeneration();
  });
  async function movieAuthHeaders(){
    if(typeof supabaseClient==="undefined")throw new Error("Ingia kwenye akaunti yako kwanza ili kutumia AI video.");
    const {data:{session}}=await supabaseClient.auth.getSession();
    if(!session?.access_token)throw new Error("Login session imeisha. Ingia tena kisha ujaribu.");
    return {"Content-Type":"application/json","Authorization":"Bearer "+session.access_token};
  }
  function makeVideoScenePrompt(scene,index,plan){
    return [
      "One continuous 3-second professional 2D animated film shot with visible purposeful character movement, not a still or slideshow.",
      "STYLE: mature cinematic "+$("dmArt").value+", expressive coherent character anatomy, detailed painted environments, layered depth, natural light and shadows.",
      "CHARACTER BIBLE — same designs in every shot: "+plan.character_bible,
      "WORLD BIBLE — preserve location and environment continuity: "+plan.world_bible,
      "EXACT ACTION in this chronological shot: "+scene.action+". Visual details: "+scene.visual_prompt,
      "CAMERA: "+scene.camera+". CONTINUITY: "+scene.continuity,
      "GENRE: "+$("dmGenre").value+". Follow only this action. Do not add characters, animals, props, locations, dialogue or actions. Do not replace the stated action with walking. Preserve exact subject count and species. No text, captions, logos or watermark.",
      "Shot "+(index+1)+" of "+plan.scenes.length+"."
    ].join(" ").slice(0,4900);
  }
  async function checkMovieStatus(){
    if(!state.movieId)return;
    const headers=await movieAuthHeaders();
    const response=await fetch("/api/movie/status?movie_id="+encodeURIComponent(state.movieId),{headers:{"Authorization":headers.Authorization},cache:"no-store"});
    const data=await response.json().catch(()=>({}));
    if(!response.ok)throw new Error(data.error||"Movie status request failed.");
    if(data.status==="failed")throw new Error(data.error||"AI video generation failed.");
    const results=$("dmAIResults");
    if(Array.isArray(data.video_urls)&&data.video_urls.length){
      results.innerHTML=data.video_urls.map((url,i)=>'<div style="background:#101a30;border:1px solid #35415f;border-radius:10px;padding:8px"><div style="font-size:11px;color:#c9c2ff;margin-bottom:6px">AI SCENE '+(i+1)+'</div><video controls playsinline preload="metadata" style="width:100%;border-radius:7px;background:#050713" src="'+String(url).replace(/&/g,"&amp;").replace(/"/g,"&quot;")+'"></video><a href="'+String(url).replace(/&/g,"&amp;").replace(/"/g,"&quot;")+'" target="_blank" rel="noopener" style="display:block;color:#bdb0ff;font-size:11px;margin-top:6px">Open / save clip</a></div>').join("");
    }
    $("dmProgress").style.width=(100*(Number(data.completed_scenes||0)/Math.max(1,Number(data.total_scenes||state.scenes.length))))+"%";
    if(data.status==="completed"){
      state.moviePolling=false;
      $("dmStatus").textContent="AI imemaliza scenes "+data.completed_scenes+"/"+data.total_scenes+". Clips zimeonyeshwa hapa chini; free LTX preview huzitoa tofauti, si MP4 moja iliyounganishwa.";
      $("dmRenderAI").disabled=false;
      return;
    }
    $("dmStatus").textContent="AI video inatengenezwa: "+(data.completed_scenes||0)+"/"+(data.total_scenes||state.scenes.length)+" scenes. GPU queue inaweza kuchukua muda.";
    window.setTimeout(()=>checkMovieStatus().catch(err=>{state.moviePolling=false;$("dmRenderAI").disabled=false;$("dmStatus").textContent="Status check: "+err.message;}),12000);
  }
  async function startAIGeneration(){
    if(!state.created||state.moviePolling)return;
    $("dmRenderAI").disabled=true;$("dmAIResults").innerHTML="";$("dmProgress").style.width="0%";
    let stage="login";
    $("dmStatus").textContent="Inaandaa scene prompts kutoka kwenye story yako na kutuma kwa AI video engine...";
    try{
      const headers=await movieAuthHeaders();
      const story=$("dmIdea").value.trim();
      stage="story planning";
      $("dmStatus").textContent="DRIPSCALLION story director is analyzing characters, actions, locations and scene order...";
      const planResponse=await fetch("/api/movie/plan",{method:"POST",headers,body:JSON.stringify({story,setting:$("dmSetting").value,characters:$("dmCharacters").value,style:$("dmArt").value,genre:$("dmGenre").value})});
      const plan=(await planResponse.json().catch(()=>null))||{};
      if(!planResponse.ok)throw new Error("Story Director ("+planResponse.status+"): "+(plan.error||plan.message||"Server returned no error details."));
      if(!Array.isArray(plan.scenes))throw new Error("Story Director returned an invalid storyboard (scenes missing).");
      const scenes=plan.scenes.map((scene,i)=>({prompt:makeVideoScenePrompt(scene,i,plan),seconds:3}));
      if(!scenes.length)throw new Error("No animation scenes were planned.");
      stage="video submission";
      $("dmStatus").textContent="Storyboard ready: "+scenes.length+" chronological scenes. Sending shots to the video renderer...";
      const response=await fetch("/api/movie",{method:"POST",headers,body:JSON.stringify({title:plan.title||story.slice(0,150),scenes})});
      const data=(await response.json().catch(()=>null))||{};
      if(!response.ok)throw new Error("Video renderer ("+response.status+"): "+(data.error||data.message||"Server returned no error details."));
      state.movieId=data.movieId;
      if(!state.movieId)throw new Error("Video renderer accepted no movie job ID.");
      state.moviePolling=true;stage="video status";
      $("dmStatus").textContent="AI job imekubaliwa. Provider: "+(data.provider||"AI video")+". Ina-render scene moja baada ya nyingine.";
      await checkMovieStatus();
    }catch(err){
      state.moviePolling=false;$("dmRenderAI").disabled=false;
      const detail=typeof err?.message==="string"&&err.message.trim()?err.message.trim():String(err??"Unknown error");
      $("dmStatus").textContent="AI video haijaanza ("+stage+"): "+detail;
    }
  }
  $("dmRenderAI").addEventListener("click",startAIGeneration);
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