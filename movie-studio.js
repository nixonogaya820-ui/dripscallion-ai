(() => {
  "use strict";
  const API = "/api";
  const STORE_KEY = "dripscallion_movie_projects_v2";
  const style = document.createElement("style");
  style.textContent = `
  #dripsMovieOverlay{position:fixed;inset:0;z-index:1000;background:#050713ed;display:none;align-items:center;justify-content:center;padding:14px}
  #dripsMovieOverlay.open{display:flex}
  .dm-panel{width:min(1100px,100%);height:min(94dvh,940px);overflow:auto;background:#10172a;border:1px solid #343b59;border-radius:20px;box-shadow:0 25px 90px #000b;color:#f5f5ff;padding:clamp(15px,3vw,28px)}
  .dm-head{display:flex;justify-content:space-between;align-items:center;gap:12px;border-bottom:1px solid #2b3450;padding-bottom:15px}
  .dm-head h2{font-size:20px;margin:0}.dm-head p{font-size:11px;color:#929bb5;margin:5px 0 0}
  .dm-close,.dm-btn{border:1px solid #454d6b;background:#202943;color:#fff;border-radius:10px;padding:9px 13px;cursor:pointer}
  .dm-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-top:17px}
  .dm-field{display:flex;flex-direction:column;gap:6px}.dm-field.full{grid-column:1/-1}
  .dm-field label{font-size:11px;color:#b9bfd5;font-weight:600}
  .dm-field input,.dm-field textarea,.dm-field select{width:100%;background:#090f20;color:#fff;border:1px solid #343d5c;border-radius:10px;padding:11px;font:inherit;font-size:13px;outline:none}
  .dm-field textarea{min-height:88px;resize:vertical}.dm-actions{display:flex;gap:9px;flex-wrap:wrap;margin-top:15px}
  .dm-primary{background:#806be7;border-color:#806be7;font-weight:700}.dm-btn:disabled{opacity:.45;cursor:not-allowed}
  .dm-status{font-size:12px;color:#c2c8dd;min-height:20px;margin-top:12px;white-space:pre-wrap}
  .dm-output{display:none;margin-top:18px;border-top:1px solid #2b3450;padding-top:16px}.dm-output.show{display:block}
  .dm-output h3{font-size:15px;margin:0 0 10px}.dm-result{white-space:pre-wrap;overflow-wrap:anywhere;background:#090f20;border:1px solid #303957;border-radius:12px;padding:14px;font-size:12px;line-height:1.7;max-height:42vh;overflow:auto}
  .dm-note{font-size:10px;color:#929bb5;line-height:1.6;margin-top:12px}
  .dm-scenes{display:grid;grid-template-columns:repeat(auto-fill,minmax(145px,1fr));gap:10px;margin-top:14px}
  .dm-scene{background:#090f20;border:1px solid #303957;border-radius:11px;padding:8px;min-width:0}
  .dm-scene img{display:block;width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:7px;background:#151b2e}
  .dm-scene strong{display:block;font-size:10px;margin-top:7px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .dm-projects{display:flex;gap:7px;flex-wrap:wrap;margin-top:10px}
  .dm-projects button{font-size:10px;padding:7px 9px;border:1px solid #343d5c;border-radius:8px;background:#171e34;color:#e8eaff}
  @media(max-width:650px){.dm-grid{grid-template-columns:1fr}.dm-field.full{grid-column:auto}.dm-panel{height:96dvh}}
  `;
  document.head.appendChild(style);
  const overlay = document.createElement("div");
  overlay.id = "dripsMovieOverlay";
  overlay.innerHTML = `
    <section class="dm-panel" role="dialog" aria-modal="true" aria-label="DRIPSCALLION Movie Studio">
      <div class="dm-head"><div><h2>🎬 DRIPSCALLION AI MOVIE STUDIO</h2><p>Story → screenplay → scene images → downloadable video draft.</p></div><button class="dm-close" id="dmClose" type="button">✕</button></div>
      <div class="dm-grid">
        <div class="dm-field full"><label for="dmIdea">MOVIE IDEA / STORY</label><textarea id="dmIdea" placeholder="Describe the movie you want to create..."></textarea></div>
        <div class="dm-field"><label for="dmGenre">GENRE</label><select id="dmGenre"><option>Action adventure</option><option>Drama</option><option>Science fiction</option><option>Fantasy</option><option>Comedy</option><option>Thriller / mystery</option><option>Documentary</option></select></div>
        <div class="dm-field"><label for="dmDuration">TARGET STORY LENGTH</label><select id="dmDuration"><option value="10">10 minutes</option><option value="30">30 minutes</option><option value="60" selected>60 minutes</option><option value="90">90 minutes</option></select></div>
        <div class="dm-field"><label for="dmLanguage">LANGUAGES</label><select id="dmLanguage"><option>English</option><option>Kiswahili sanifu</option><option>Kenyan Sheng</option><option>Kiswahili cha Pwani</option><option>English and Kiswahili</option><option>English, Kiswahili and Sheng</option><option>Multilingual (choose per character)</option></select></div>
        <div class="dm-field"><label for="dmAccent">VOICE ACCENT / DIALECT</label><select id="dmAccent"><option>Kenyan English</option><option>Kenyan Sheng</option><option>Kiswahili sanifu</option><option>Kiswahili cha Pwani (Coastal)</option><option>British English</option><option>American English</option><option>South African English</option><option>Nigerian English</option><option>Indian English</option><option>Australian English</option><option>Irish English</option><option>French</option><option>Spanish</option><option>German</option><option>Arabic</option><option>Mandarin Chinese</option><option>Different accent for each character</option></select></div>
        <div class="dm-field"><label for="dmSpeechSpeed">DIALOGUE SPEED</label><select id="dmSpeechSpeed"><option value="natural">Natural everyday pace</option><option value="slow">Slow and deliberate when the scene needs it</option><option value="fast">Fast but clearly understandable</option><option value="adaptive">Adaptive: changes naturally by emotion and scene</option></select></div>
        <div class="dm-field"><label for="dmActing">ACTING & MOVEMENT</label><select id="dmActing"><option>Natural realistic human acting</option><option>Expressive cinematic acting</option><option>Subtle restrained acting</option><option>High-energy action performance</option></select></div>
        <div class="dm-field full"><label for="dmSetting">MOVIE SETTING / COUNTRY</label><input id="dmSetting" placeholder="e.g. Kenya, London, New York, fictional world, or multiple countries"></div>
        <div class="dm-field"><label for="dmLook">VISUAL STYLE</label><select id="dmLook"><option>Cinematic realistic</option><option>Hollywood action</option><option>Photorealistic drama</option><option>Anime</option><option>Fantasy cinematic</option><option>Documentary realism</option></select></div>
        <div class="dm-field full"><label for="dmCharacters">CHARACTERS (optional)</label><textarea id="dmCharacters" placeholder="Names, roles, personalities, appearance... If blank, create original fictional characters."></textarea></div>
        <div class="dm-field full"><label for="dmRules">IMPORTANT DETAILS</label><textarea id="dmRules" placeholder="Locations, key events, ending, themes, or details that must stay consistent..."></textarea></div>
      </div>
      <div class="dm-actions">
        <button class="dm-btn dm-primary" id="dmGenerate" type="button">1. Create screenplay</button>
        <button class="dm-btn" id="dmFrames" type="button" disabled>2. Generate scene images</button>
        <button class="dm-btn" id="dmVideo" type="button" disabled>3. Export video draft</button>
        <button class="dm-btn" id="dmSave" type="button" disabled>Save project</button>
        <button class="dm-btn" id="dmDownload" type="button" disabled>Download screenplay</button>
      </div>
      <div class="dm-status" id="dmStatus" aria-live="polite"></div>
      <div class="dm-output" id="dmOutput">
        <h3>Screenplay & production blueprint</h3><div class="dm-result" id="dmResult"></div>
        <h3 style="margin-top:16px">Scene frames</h3><div class="dm-scenes" id="dmScenes"></div>
        <div class="dm-note">Important: this free-first build makes a screenplay, AI-generated still scene images and a silent WebM slideshow draft with gentle camera movement. It does not yet generate real moving actors, lip-sync or a full-length cinematic film. AI image requests use Cloudflare Workers AI and remain subject to its available quota and limits. Browser video export is local to this device.</div>
      </div>
      <div style="margin-top:18px;border-top:1px solid #2b3450;padding-top:12px"><h3 style="font-size:13px">Saved projects on this device</h3><div class="dm-projects" id="dmProjects"></div></div>
    </section>`;
  document.body.appendChild(overlay);
  const $ = id => document.getElementById(id);
  let latest = "", latestTitle = "DRIPSCALLION Movie", frames = [], busy = false;
  function close(){ if(!busy) overlay.classList.remove("open"); }
  function show(){ overlay.classList.add("open"); renderProjects(); }
  function readProjects(){try{return JSON.parse(localStorage.getItem(STORE_KEY)||"[]")}catch{return []}}
  function safeName(v){return (v||"dripscallion-movie").replace(/[^a-z0-9]+/gi,"-").replace(/^-|-$/g,"").toLowerCase()||"dripscallion-movie"}
  function download(name,blob){const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1500)}
  function setStatus(v){$("dmStatus").textContent=v}
  function renderProjects(){
    const box=$("dmProjects");box.innerHTML="";
    const projects=readProjects();
    if(!projects.length){box.textContent="No saved projects yet.";return}
    projects.slice(0,10).forEach(p=>{const b=document.createElement("button");b.textContent="Open: "+(p.title||"Untitled");b.addEventListener("click",()=>{latest=p.content||"";latestTitle=p.title||"DRIPSCALLION Movie";frames=Array.isArray(p.frames)?p.frames:[];$("dmIdea").value=p.idea||"";$("dmResult").textContent=latest;$("dmOutput").classList.add("show");$("dmDownload").disabled=!latest;$("dmSave").disabled=!latest;$("dmFrames").disabled=!latest;renderFrames();setStatus("Project imefunguliwa kutoka kifaa hiki.")});box.appendChild(b)})
  }
  function renderFrames(){
    const box=$("dmScenes");box.innerHTML="";
    frames.forEach((f,i)=>{const card=document.createElement("div");card.className="dm-scene";const img=document.createElement("img");img.src=f.image;img.alt=f.title||("Scene "+(i+1));const title=document.createElement("strong");title.textContent=(i+1)+". "+(f.title||"Scene");card.append(img,title);box.appendChild(card)})
    $("dmVideo").disabled=!frames.length;
  }
  async function post(path,payload){
    const r=await fetch(API+path,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
    const data=await r.json().catch(()=>({error:"Server returned an unreadable response."}));
    if(!r.ok)throw new Error(data.error||("Request failed ("+r.status+")."));
    return data;
  }
  $("dmClose").addEventListener("click",close);
  overlay.addEventListener("click",e=>{if(e.target===overlay)close()});
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&overlay.classList.contains("open"))close()});
  document.getElementById("movieStudioButton")?.addEventListener("click",()=>{document.getElementById("plusMenu")?.classList.remove("open");document.getElementById("plusButton")?.classList.remove("active");show()});
  $("dmGenerate").addEventListener("click",async()=>{
    const idea=$("dmIdea").value.trim();if(!idea){setStatus("Andika kwanza wazo la movie yako.");return}
    if(busy)return;busy=true;$("dmGenerate").disabled=true;$("dmFrames").disabled=true;$("dmVideo").disabled=true;$("dmSave").disabled=true;$("dmDownload").disabled=true;$("dmOutput").classList.remove("show");frames=[];latest="";
    const duration=$("dmDuration").value,genre=$("dmGenre").value,language=$("dmLanguage").value,accent=$("dmAccent").value,speechSpeed=$("dmSpeechSpeed").value,acting=$("dmActing").value,setting=$("dmSetting").value.trim()||"Choose locations that best fit the story; not limited to Kenya",look=$("dmLook").value;
    const characters=$("dmCharacters").value.trim()||"Create original fictional characters and include a character bible.";
    const rules=$("dmRules").value.trim()||"Use a coherent beginning, middle and complete ending.";
    const prompt=`You are DRIPSCALLION AI MOVIE STUDIO's screenwriter. Create an original ${duration}-minute ${genre} movie in ${language}. Main voice accent/dialect: ${accent}. Dialogue speed: ${speechSpeed}. Acting style: ${acting}. Setting: ${setting}. Visual direction: ${look}. The film may be set anywhere in the world; do not assume Kenya unless requested.
MOVIE IDEA: ${idea}
CHARACTERS: ${characters}
REQUIRED DETAILS: ${rules}
Return a complete and coherent production blueprint in Markdown:
1. MOVIE TITLE and logline
2. Story summary with beginning, middle, climax and ending
3. Character bible with stable appearance, wardrobe, personality and voice for each character. If no reference photos exist, create fictional character designs.
4. World and location bible
5. Screenplay with scene headings, action, natural dialogue and transitions, paced for the requested runtime. Dialogue must sound naturally human: no robotic pacing, unnatural pauses or stretched syllables. Adapt speaking rate to emotion and scene; fast speech remains intelligible. Use authentic selected languages, dialects and accents, with correct grammar and idioms. For multilingual films, assign each character a language/accent profile and keep it consistent. Distinguish standard Kiswahili, Kenyan Sheng and Coastal Kiswahili rather than blending them carelessly. Include natural turn-taking, breaths, reactions and interruptions where appropriate. Acting direction must specify believable eye-lines, facial expressions, gestures, posture, walking/running, turns, interaction with props and coordinated movement; maintain body/wardrobe/prop continuity.
6. At least 6 numbered scenes, each with a short scene title, location, characters, action, spoken dialogue, performance notes and a standalone detailed cinematic STILL-IMAGE prompt. Describe a single frozen frame, camera framing, lighting, atmosphere and continuity. No text or captions inside images. Also provide a separate VIDEO-ACTION brief per scene describing continuous actor movement, camera movement, timing and interaction for a future video engine; do not claim a still image is video.
7. Continuity checklist for faces, hair, wardrobe, props and timeline.
Do not claim video has been rendered. Give a complete ending, no placeholders.`;
    try{
      setStatus("DRIPSCALLION AI inaandika screenplay...");
      const data=await post("/chat",{message:prompt});latest=String(data.response||"").trim();if(!latest)throw new Error("AI haikurudisha screenplay.");
      latestTitle=(latest.match(/(?:MOVIE TITLE|TITLE)\s*[:：#* ]+([^\n]+)/i)||[])[1]?.replace(/[*#]/g,"").trim()||"DRIPSCALLION Movie";
      $("dmResult").textContent=latest;$("dmOutput").classList.add("show");$("dmFrames").disabled=false;$("dmSave").disabled=false;$("dmDownload").disabled=false;
      setStatus("Screenplay imekamilika. Sasa unaweza kuunda picha za scenes.");
    }catch(e){setStatus("Hitilafu: "+e.message)}
    finally{busy=false;$("dmGenerate").disabled=false}
  });
  $("dmFrames").addEventListener("click",async()=>{
    if(!latest||busy)return;busy=true;$("dmFrames").disabled=true;$("dmVideo").disabled=true;frames=[];
    try{
      setStatus("AI inatengeneza scene prompts...");
      const prompt=`From this screenplay, return ONLY valid JSON (no Markdown fences), an array of exactly 6 objects with keys "title" and "prompt". Each prompt must be one standalone cinematic still frame description, photorealistic, 16:9, detailed location/action/lighting/camera. Keep each named character's appearance and clothing consistent across all six images. Do not include text in images. SCREENPLAY:\n${latest.slice(0,14000)}`;
      const plan=await post("/chat",{message:prompt});
      let raw=String(plan.response||"").trim().replace(/^\`\`\`(?:json)?/i,"").replace(/\`\`\`$/,"").trim();
      const parsed=JSON.parse(raw);if(!Array.isArray(parsed)||!parsed.length)throw new Error("Scene prompts hazikuja katika format sahihi.");
      const scenes=parsed.slice(0,6);
      for(let i=0;i<scenes.length;i++){
        setStatus("Inatengeneza picha ya scene "+(i+1)+" kati ya "+scenes.length+"...");
        const img=await post("/image",{prompt:String(scenes[i].prompt||"").slice(0,2000),steps:4});
        if(!img.image)throw new Error("Picha ya scene "+(i+1)+" haikurudi.");
        frames.push({title:String(scenes[i].title||("Scene "+(i+1))),image:img.image});
        renderFrames();
      }
      setStatus("Picha "+frames.length+" za scenes zimetengenezwa. Unaweza ku-export video draft.");
      $("dmSave").disabled=false;
    }catch(e){setStatus("Scene generation imesimama: "+e.message+" Unaweza kujaribu tena; scenes zilizokamilika zimehifadhiwa kwenye ukurasa huu.");}
    finally{busy=false;$("dmFrames").disabled=!latest}
  });
  $("dmVideo").addEventListener("click",async()=>{
    if(!frames.length||busy)return;
    if(!window.MediaRecorder||!HTMLCanvasElement.prototype.captureStream){setStatus("Browser hii haiungi mkono WebM export. Tumia Chrome au Edge ya kisasa.");return}
    busy=true;$("dmVideo").disabled=true;
    try{
      const canvas=document.createElement("canvas");canvas.width=1280;canvas.height=720;
      const ctx=canvas.getContext("2d");const stream=canvas.captureStream(24);
      const mime=["video/webm;codecs=vp9","video/webm;codecs=vp8","video/webm"].find(t=>MediaRecorder.isTypeSupported(t));
      if(!mime)throw new Error("WebM recording haipatikani kwenye browser hii.");
      const recorder=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:4500000});
      const chunks=[];recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
      const finished=new Promise((resolve,reject)=>{recorder.onstop=resolve;recorder.onerror=()=>reject(new Error("Video recording imeshindwa."))});
      recorder.start(250);
      for(let i=0;i<frames.length;i++){
        const img=new Image();img.src=frames[i].image;await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=()=>reject(new Error("Scene image haifunguki."))});
        const start=performance.now(),durationMs=5000;
        while(performance.now()-start<durationMs){
          const p=Math.min(1,(performance.now()-start)/durationMs),scale=1+0.045*p;
          const iw=img.width,ih=img.height,base=Math.max(canvas.width/iw,canvas.height/ih),sw=canvas.width/(base*scale),sh=canvas.height/(base*scale);
          const sx=(iw-sw)/2,sy=(ih-sh)/2;
          ctx.fillStyle="#050713";ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,sx,sy,sw,sh,0,0,canvas.width,canvas.height);
          ctx.fillStyle="rgba(0,0,0,.42)";ctx.fillRect(0,canvas.height-74,canvas.width,74);
          ctx.fillStyle="#fff";ctx.font="bold 25px Arial";ctx.fillText(frames[i].title||("Scene "+(i+1)),48,canvas.height-31);
          await new Promise(r=>setTimeout(r,40));
        }
      }
      recorder.stop();await finished;stream.getTracks().forEach(t=>t.stop());
      const blob=new Blob(chunks,{type:"video/webm"});if(!blob.size)throw new Error("Video file ilikuwa tupu.");
      download(safeName(latestTitle)+"-video-draft.webm",blob);
      setStatus("Video draft imetengenezwa na kupakuliwa. Ni slideshow ya scenes, bila dialogue/audio wala moving actors.");
    }catch(e){setStatus("Video export imeshindwa: "+e.message)}
    finally{busy=false;$("dmVideo").disabled=!frames.length}
  });
  $("dmSave").addEventListener("click",()=>{
    if(!latest)return;const projects=readProjects();projects.unshift({id:Date.now(),title:latestTitle,createdAt:new Date().toISOString(),idea:$("dmIdea").value.trim(),content:latest,frames});
    try{localStorage.setItem(STORE_KEY,JSON.stringify(projects.slice(0,12)));setStatus("Project imehifadhiwa kwenye browser hii.");renderProjects()}
    catch{setStatus("Hifadhi imeshindikana. Screenplay bado unaweza kuipakua. Picha nyingi zinaweza kutumia nafasi kubwa ya kifaa.")}
  });
  $("dmDownload").addEventListener("click",()=>{if(latest)download(safeName(latestTitle)+".md",new Blob([latest],{type:"text/markdown;charset=utf-8"}))});
})();
