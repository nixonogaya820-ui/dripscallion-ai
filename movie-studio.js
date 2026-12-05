(() => {
  "use strict";
  const API = "/api/chat";
  const STORE_KEY = "dripscallion_movie_projects_v1";
  const style = document.createElement("style");
  style.textContent = `
  #dripsMovieOverlay{position:fixed;inset:0;z-index:1000;background:#050713ed;display:none;align-items:center;justify-content:center;padding:14px}
  #dripsMovieOverlay.open{display:flex}
  .dm-panel{width:min(1040px,100%);height:min(92dvh,900px);overflow:auto;background:#10172a;border:1px solid #343b59;border-radius:20px;box-shadow:0 25px 90px #000b;color:#f5f5ff;padding:clamp(15px,3vw,28px)}
  .dm-head{display:flex;justify-content:space-between;align-items:center;gap:12px;border-bottom:1px solid #2b3450;padding-bottom:15px}
  .dm-head h2{font-size:20px;margin:0}.dm-head p{font-size:11px;color:#929bb5;margin:5px 0 0}
  .dm-close,.dm-btn{border:1px solid #454d6b;background:#202943;color:#fff;border-radius:10px;padding:9px 13px;cursor:pointer}
  .dm-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-top:17px}
  .dm-field{display:flex;flex-direction:column;gap:6px}.dm-field.full{grid-column:1/-1}
  .dm-field label{font-size:11px;color:#b9bfd5;font-weight:600}
  .dm-field input,.dm-field textarea,.dm-field select{width:100%;background:#090f20;color:#fff;border:1px solid #343d5c;border-radius:10px;padding:11px;font:inherit;font-size:13px;outline:none}
  .dm-field textarea{min-height:88px;resize:vertical}.dm-actions{display:flex;gap:9px;flex-wrap:wrap;margin-top:15px}
  .dm-primary{background:#806be7;border-color:#806be7;font-weight:700}.dm-status{font-size:12px;color:#c2c8dd;min-height:20px;margin-top:12px;white-space:pre-wrap}
  .dm-output{display:none;margin-top:18px;border-top:1px solid #2b3450;padding-top:16px}.dm-output.show{display:block}
  .dm-output h3{font-size:15px;margin:0 0 10px}.dm-result{white-space:pre-wrap;overflow-wrap:anywhere;background:#090f20;border:1px solid #303957;border-radius:12px;padding:14px;font-size:12px;line-height:1.7;max-height:48vh;overflow:auto}
  .dm-note{font-size:10px;color:#929bb5;line-height:1.6;margin-top:12px}
  @media(max-width:650px){.dm-grid{grid-template-columns:1fr}.dm-field.full{grid-column:auto}.dm-panel{height:96dvh}}
  `;
  document.head.appendChild(style);
  const overlay = document.createElement("div");
  overlay.id = "dripsMovieOverlay";
  overlay.innerHTML = `
    <section class="dm-panel" role="dialog" aria-modal="true" aria-label="DRIPSCALLION Movie Studio">
      <div class="dm-head"><div><h2>🎬 DRIPSCALLION AI MOVIE STUDIO</h2><p>From story idea to a structured movie production plan.</p></div><button class="dm-close" id="dmClose" type="button">✕</button></div>
      <div class="dm-grid">
        <div class="dm-field full"><label for="dmIdea">MOVIE IDEA / STORY</label><textarea id="dmIdea" placeholder="Describe the movie you want to create..."></textarea></div>
        <div class="dm-field"><label for="dmGenre">GENRE</label><select id="dmGenre"><option>Action adventure</option><option>Drama</option><option>Science fiction</option><option>Fantasy</option><option>Comedy</option><option>Thriller / mystery</option><option>Romance</option><option>Documentary</option></select></div>
        <div class="dm-field"><label for="dmDuration">TARGET LENGTH</label><select id="dmDuration"><option value="10">10 minutes</option><option value="30">30 minutes</option><option value="60" selected>60 minutes</option><option value="90">90 minutes</option></select></div>
        <div class="dm-field"><label for="dmLanguage">MOVIE LANGUAGE</label><select id="dmLanguage"><option>English</option><option>Kiswahili</option><option>Kenyan Sheng</option><option>English and Kiswahili</option></select></div>
        <div class="dm-field"><label for="dmLook">VISUAL STYLE</label><select id="dmLook"><option>Cinematic realistic</option><option>Hollywood action</option><option>Photorealistic drama</option><option>Anime</option><option>Fantasy cinematic</option><option>Documentary realism</option></select></div>
        <div class="dm-field full"><label for="dmCharacters">CHARACTERS (optional)</label><textarea id="dmCharacters" placeholder="Names, roles, personalities, relationships, appearance... If blank, create original characters."></textarea></div>
        <div class="dm-field full"><label for="dmRules">IMPORTANT DETAILS / THINGS TO INCLUDE</label><textarea id="dmRules" placeholder="Locations, key events, ending, themes, or anything that must stay consistent..."></textarea></div>
      </div>
      <div class="dm-actions"><button class="dm-btn dm-primary" id="dmGenerate" type="button">Create movie screenplay & scene plan</button><button class="dm-btn" id="dmSave" type="button" disabled>Save project</button><button class="dm-btn" id="dmDownload" type="button" disabled>Download screenplay</button></div>
      <div class="dm-status" id="dmStatus" aria-live="polite"></div>
      <div class="dm-output" id="dmOutput"><h3>Movie production blueprint</h3><div class="dm-result" id="dmResult"></div><p class="dm-note">This first build creates the screenplay, character bible and scene-by-scene production plan. Actual AI video rendering and movie export are not active yet; no paid video service is connected.</p></div>
    </section>`;
  document.body.appendChild(overlay);
  const $ = id => document.getElementById(id);
  let latest = "";
  let latestTitle = "DRIPSCALLION Movie";
  function close(){overlay.classList.remove("open");}
  function show(){overlay.classList.add("open");}
  function downloadText(name, content){
    const blob = new Blob([content],{type:"text/plain;charset=utf-8"});
    const url = URL.createObjectURL(blob);
    const a=document.createElement("a");a.href=url;a.download=name;a.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  function readProjects(){try{return JSON.parse(localStorage.getItem(STORE_KEY)||"[]")}catch{return []}}
  $("dmClose").addEventListener("click",close);
  overlay.addEventListener("click",e=>{if(e.target===overlay)close()});
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&overlay.classList.contains("open"))close()});
  const launch=()=>{document.getElementById("plusMenu")?.classList.remove("open");document.getElementById("plusButton")?.classList.remove("active");show();};
  document.getElementById("movieStudioButton")?.addEventListener("click",launch);
  $("dmGenerate").addEventListener("click",async()=>{
    const idea=$("dmIdea").value.trim();
    if(!idea){$("dmStatus").textContent="Andika kwanza wazo la movie yako.";return;}
    const duration=$("dmDuration").value, genre=$("dmGenre").value, language=$("dmLanguage").value, look=$("dmLook").value;
    const characters=$("dmCharacters").value.trim()||"Create original, memorable characters and include a character bible.";
    const rules=$("dmRules").value.trim()||"Use a coherent beginning, middle and ending.";
    const prompt = `You are the screenplay and production-planning engine for DRIPSCALLION AI MOVIE STUDIO. Create an original, coherent ${duration}-minute ${genre} movie in ${language}, visual direction: ${look}.
MOVIE IDEA: ${idea}
CHARACTERS: ${characters}
REQUIRED DETAILS: ${rules}
Return a detailed but practical production blueprint in clear Markdown with these sections:
1. MOVIE TITLE and logline
2. STORY SUMMARY with beginning, middle, climax and ending
3. CHARACTER BIBLE: each character's name, role, personality, appearance description, age range if relevant, wardrobe continuity, voice description and stable visual identity prompt. If no reference photos exist, create original fictional character designs.
4. WORLD & LOCATION BIBLE
5. FULL SCREENPLAY: scene headings, action, dialogue and transitions, paced to the requested runtime. Keep dialogue natural and in the requested language.
6. SCENE-BY-SCENE SHOT PLAN: numbered scenes, estimated duration, location, characters, action, camera framing/movement, lighting, sound and a standalone video-generation prompt for each scene.
7. CONTINUITY CHECKLIST: keep faces, hair, wardrobe, props, geography and timeline consistent.
Do not claim any video has been rendered. Avoid placeholders and make the ending complete. `;
    $("dmGenerate").disabled=true;$("dmSave").disabled=true;$("dmDownload").disabled=true;
    $("dmStatus").textContent="DRIPSCALLION AI inaandika screenplay na kupanga scenes... Tafadhali subiri.";
    $("dmOutput").classList.remove("show");latest="";
    try{
      const response=await fetch(API,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({message:prompt})});
      const data=await response.json();
      if(!response.ok)throw new Error(data.error||"Imeshindikana kuunda screenplay.");
      latest=String(data.response||"").trim();
      if(!latest)throw new Error("AI haikurudisha screenplay.");
      latestTitle=(latest.match(/(?:MOVIE TITLE|TITLE)\s*[:：#* ]+([^\n]+)/i)||[])[1]?.replace(/[*#]/g,"").trim()||"DRIPSCALLION Movie";
      $("dmResult").textContent=latest;$("dmOutput").classList.add("show");
      $("dmStatus").textContent="Screenplay na production plan vimetengenezwa. Unaweza kuhifadhi au kupakua.";
      $("dmSave").disabled=false;$("dmDownload").disabled=false;
    }catch(err){$("dmStatus").textContent="Hitilafu: "+(err.message||"Jaribu tena.");}
    finally{$("dmGenerate").disabled=false;}
  });
  $("dmSave").addEventListener("click",()=>{
    if(!latest)return;
    const projects=readProjects();
    projects.unshift({id:Date.now(),title:latestTitle,createdAt:new Date().toISOString(),idea:$("dmIdea").value.trim(),content:latest});
    try{localStorage.setItem(STORE_KEY,JSON.stringify(projects.slice(0,20)));$("dmStatus").textContent="Project imehifadhiwa kwenye kifaa hiki.";}
    catch{$("dmStatus").textContent="Hifadhi imeshindikana. Screenplay bado unaweza kuipakua.";}
  });
  $("dmDownload").addEventListener("click",()=>{if(latest)downloadText((latestTitle.replace(/[^a-z0-9]+/gi,"-").toLowerCase()||"dripscallion-movie")+".md",latest);});
})();