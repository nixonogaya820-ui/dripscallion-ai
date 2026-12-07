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
  .dm-animation-box{grid-column:1/-1;padding:13px;border:1px solid #51477e;background:#17152d;border-radius:13px}
  .dm-animation-box h3{font-size:13px;margin:0 0 8px}.dm-animation-help{font-size:10px;color:#aaa4c9;line-height:1.6;margin-bottom:10px}
  .dm-photo-row{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.5fr);gap:10px;align-items:start}
  .dm-photo-preview{display:none;width:100%;max-height:190px;object-fit:contain;background:#080d1a;border:1px solid #353b59;border-radius:9px}
  .dm-photo-preview.show{display:block}.dm-animation-box input[type=file]{font-size:11px}
  .dm-animation-box textarea{width:100%;min-height:65px;background:#090f20;color:#fff;border:1px solid #343d5c;border-radius:9px;padding:10px;font:inherit;font-size:12px;resize:vertical}
  @media(max-width:650px){.dm-photo-row{grid-template-columns:1fr}.dm-animation-box{grid-column:auto}}
  .dm-scenes{display:grid;grid-template-columns:repeat(auto-fill,minmax(145px,1fr));gap:10px;margin-top:14px}
  .dm-scene{background:#090f20;border:1px solid #303957;border-radius:11px;padding:8px;min-width:0}
  .dm-scene img{display:block;width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:7px;background:#151b2e}
  .dm-scene strong{display:block;font-size:10px;margin-top:7px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .dm-clip-download{display:block;width:100%;margin-top:8px;padding:8px;border:1px solid #7665cf;border-radius:8px;background:#272044;color:#fff;font-size:11px;font-weight:700;cursor:pointer}
  .dm-clip-download:disabled{opacity:.5;cursor:wait}
  .dm-projects{display:flex;gap:7px;flex-wrap:wrap;margin-top:10px}
  .dm-projects button{font-size:10px;padding:7px 9px;border:1px solid #343d5c;border-radius:8px;background:#171e34;color:#e8eaff}
  @media(max-width:650px){.dm-grid{grid-template-columns:1fr}.dm-field.full{grid-column:auto}.dm-panel{height:96dvh}}
  `;
  document.head.appendChild(style);
  const overlay = document.createElement("div");
  overlay.id = "dripsMovieOverlay";
  overlay.innerHTML = `
    <section class="dm-panel" role="dialog" aria-modal="true" aria-label="DRIPSCALLION Movie Studio">
      <div class="dm-head"><div><h2>🎬 DRIPSCALLION AI MOVIE STUDIO</h2><p>Story → screenplay → real moving video clips.</p></div><button class="dm-close" id="dmClose" type="button">✕</button></div>
      <div class="dm-grid">
        <div class="dm-field full"><label for="dmIdea">MOVIE IDEA / STORY</label><textarea id="dmIdea" placeholder="Describe the movie you want to create..."></textarea></div>
        <div class="dm-field"><label for="dmGenre">GENRE</label><select id="dmGenre"><option>Action adventure</option><option>Drama</option><option>Science fiction</option><option>Fantasy</option><option>Comedy</option><option>Thriller / mystery</option><option>Documentary</option></select></div>
        <div class="dm-field"><label for="dmDuration">TARGET STORY LENGTH</label><select id="dmDuration"><option value="10">10 minutes</option><option value="30">30 minutes</option><option value="60" selected>60 minutes</option><option value="90">90 minutes</option></select></div>
        <div class="dm-field"><label for="dmLanguage">LANGUAGES</label><select id="dmLanguage"><option>English</option><option>Kiswahili sanifu</option><option>Kenyan Sheng</option><option>Kiswahili cha Pwani</option><option>English and Kiswahili</option><option>English, Kiswahili and Sheng</option><option>Multilingual (choose per character)</option></select></div>
        <div class="dm-field"><label for="dmAccent">VOICE ACCENT / DIALECT</label><select id="dmAccent"><option>Kenyan English</option><option>Kenyan Sheng</option><option>Kiswahili sanifu</option><option>Kiswahili cha Pwani (Coastal)</option><option>British English</option><option>American English</option><option>South African English</option><option>Nigerian English</option><option>Indian English</option><option>Australian English</option><option>Irish English</option><option>French</option><option>Spanish</option><option>German</option><option>Arabic</option><option>Mandarin Chinese</option><option>Different accent for each character</option></select></div>
        <div class="dm-field"><label for="dmSpeechSpeed">DIALOGUE SPEED</label><select id="dmSpeechSpeed"><option value="natural">Natural everyday pace</option><option value="slow">Slow and deliberate when the scene needs it</option><option value="fast">Fast but clearly understandable</option><option value="adaptive">Adaptive: changes naturally by emotion and scene</option></select></div>
        <div class="dm-field"><label for="dmActing">ACTING & MOVEMENT</label><select id="dmActing"><option>Natural realistic human acting</option><option>Expressive cinematic acting</option><option>Subtle restrained acting</option><option>High-energy action performance</option></select></div>
        <div class="dm-field full"><label for="dmSetting">MOVIE SETTING / COUNTRY</label><input id="dmSetting" placeholder="e.g. Kenya, London, New York, fictional world, or multiple countries"></div>
        <div class="dm-field"><label for="dmLook">VISUAL STYLE</label><select id="dmLook"><option>Cinematic realistic</option><option>Hollywood action</option><option>Photorealistic drama</option><option>Clean 2D cartoon animation</option><option>Cinematic 3D animation (original characters)</option><option>Anime</option><option>Fantasy cinematic</option><option>Documentary realism</option></select></div>
        <div class="dm-animation-box">
          <h3>🎞️ OPTIONAL: Photo-to-Video</h3>
          <div class="dm-animation-help">Hii ni option ya ziada tu. Kwa kutengeneza video kutoka kwenye maandishi, usi-upload picha; andika story yako kisha tumia hatua za video zilizo chini.</div>
          <div class="dm-photo-row">
            <div class="dm-field"><label for="dmPhotoInput">UPLOAD PICTURE (JPG / PNG / WEBP, max 5 MB)</label><input id="dmPhotoInput" type="file" accept="image/jpeg,image/png,image/webp"><img id="dmPhotoPreview" class="dm-photo-preview" alt="Uploaded animation reference"></div>
            <div class="dm-field"><label for="dmPhotoMotion">WHAT SHOULD HAPPEN IN THE ANIMATION?</label><textarea id="dmPhotoMotion" placeholder="Example: The person turns naturally, smiles, waves at the camera; hair and clothes move gently in the breeze. Keep the same identity and outfit."></textarea><div class="dm-actions"><button class="dm-btn dm-primary" id="dmAnimatePhoto" type="button" disabled>Animate uploaded picture</button><button class="dm-btn" id="dmClearPhoto" type="button">Remove picture</button></div></div>
          </div>
          <div class="dm-note">Photo animation uses the connected DRIPSCALLION GPU runner and returns one MP4 clip. It will not change the original uploaded file. No GPU job is sent until you press Animate uploaded picture.</div>
        </div>
        <div class="dm-field full"><label for="dmCharacters">CHARACTERS (optional)</label><textarea id="dmCharacters" placeholder="Names, roles, personalities, appearance... If blank, create original fictional characters."></textarea></div>
        <div class="dm-field full"><label for="dmRules">IMPORTANT DETAILS</label><textarea id="dmRules" placeholder="Locations, key events, ending, themes, or details that must stay consistent..."></textarea></div>
      </div>
      <div class="dm-actions">
        <button class="dm-btn dm-primary" id="dmGenerate" type="button">1. Create screenplay</button>
        <button class="dm-btn" id="dmFrames" type="button" disabled>2. Prepare video scenes (text only)</button>
        <button class="dm-btn" id="dmVideo" type="button" disabled>3. Generate scene video clips (free GPU)</button>
        <button class="dm-btn" id="dmSave" type="button" disabled>Save project</button>
        <button class="dm-btn" id="dmDownload" type="button" disabled>Download screenplay</button>
      </div>
      <div class="dm-status" id="dmStatus" aria-live="polite"></div>
      <div class="dm-output" id="dmOutput">
        <h3>Screenplay & production blueprint</h3><div class="dm-result" id="dmResult"></div>
        <h3 style="margin-top:16px">Text-to-video scenes & generated video clips</h3><div class="dm-scenes" id="dmScenes"></div>
        <div class="dm-note">Text prompts huenda kwenye public Hugging Face LTX Video Space. Free GPU ina foleni na matumizi yenye kikomo. Kwa sasa kila scene hutolewa kama clip tofauti; kuziunganisha kuwa MP4 moja kunahitaji hatua ya ziada.</div>
      </div>
      <div style="margin-top:18px;border-top:1px solid #2b3450;padding-top:12px"><h3 style="font-size:13px">Saved projects on this device</h3><div class="dm-projects" id="dmProjects"></div></div>
    </section>`;
  document.body.appendChild(overlay);
  const $ = id => document.getElementById(id);
  let latest = "", latestTitle = "DRIPSCALLION Movie", frames = [], busy = false, animationPhoto = null, animationPhotoName = "", photoAnimationBlobUrl = null, finalMovieUrl = null, currentMovieId = null;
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
    if(finalMovieUrl){
      const finalCard=document.createElement("div");finalCard.className="dm-scene";
      const finalTitle=document.createElement("strong");finalTitle.textContent="Final assembled movie (MP4)";finalCard.append(finalTitle);
      const finalVideo=document.createElement("video");finalVideo.src=finalMovieUrl;finalVideo.controls=true;finalVideo.playsInline=true;finalVideo.preload="metadata";finalVideo.style.cssText="display:block;width:100%;aspect-ratio:16/9;background:#000;border-radius:7px;margin-top:7px";
      const finalDownload=document.createElement("button");finalDownload.type="button";finalDownload.className="dm-clip-download";finalDownload.textContent="Download complete movie (MP4)";
      finalDownload.addEventListener("click",async()=>{
        finalDownload.disabled=true;finalDownload.textContent="Preparing download...";
        try{
          const {data:{session}}=await supabaseClient.auth.getSession();
          if(!session?.access_token)throw new Error("Please log in again to download this movie.");
          const response=await fetch(API+"/movie/file?movie_id="+encodeURIComponent(currentMovieId),{headers:{"Authorization":"Bearer "+session.access_token},cache:"no-store"});
          if(!response.ok){const data=await response.json().catch(()=>({}));throw new Error(data.error||("Download failed ("+response.status+")."));}
          const blob=await response.blob();if(!blob.size)throw new Error("The MP4 file is empty.");
          download(safeName(latestTitle)+".mp4",blob);setStatus("Complete movie downloaded. The server keeps only temporary render files.");
        }catch(error){setStatus("Movie download failed: "+error.message)}
        finally{finalDownload.disabled=false;finalDownload.textContent="Download complete movie (MP4)"}
      });
      finalCard.append(finalVideo,finalDownload);box.append(finalCard);
    }
    frames.forEach((f,i)=>{
      const card=document.createElement("div");card.className="dm-scene";
      const title=document.createElement("strong");title.textContent=(i+1)+". "+(f.title||"Scene");card.append(title);
      if(f.videoUrl){
        const video=document.createElement("video");video.src=f.videoUrl;video.controls=true;video.playsInline=true;video.preload="metadata";video.style.cssText="display:block;width:100%;aspect-ratio:16/9;background:#000;border-radius:7px;margin-top:7px";
        const downloadButton=document.createElement("button");downloadButton.type="button";downloadButton.className="dm-clip-download";downloadButton.textContent="Download video clip";downloadButton.addEventListener("click",()=>downloadVideoClip(f,downloadButton));card.append(video,downloadButton);
      }else if(f.image){
        const img=document.createElement("img");img.src=f.image;img.alt=f.title||("Scene "+(i+1));card.append(img);
      }else{
        const preview=document.createElement("div");preview.style.cssText="font-size:10px;line-height:1.5;color:#c7cbe0;margin-top:7px;max-height:100px;overflow:auto";
        preview.textContent=String(f.prompt||"Text-to-video scene ready.").slice(0,420);card.append(preview);
      }
      box.appendChild(card);
    });
    $("dmVideo").disabled=!frames.length;
  }
  async function post(path,payload){
    const {data:{session}}=await supabaseClient.auth.getSession();
    if(!session?.access_token)throw new Error("Please log in before generating movie clips.");
    const r=await fetch(API+path,{method:"POST",headers:{"Content-Type":"application/json","Authorization":"Bearer "+session.access_token},body:JSON.stringify(payload)});
    const data=await r.json().catch(()=>({error:"Server returned an unreadable response."}));
    if(!r.ok)throw new Error(data.error||("Request failed ("+r.status+")."));
    return data;
  }
  function readAnimationPhoto(file){
    return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result||""));reader.onerror=()=>reject(new Error("Could not read the selected picture."));reader.readAsDataURL(file)});
  }
  function clearAnimationPhoto(){animationPhoto=null;animationPhotoName="";$("dmPhotoInput").value="";$("dmPhotoPreview").removeAttribute("src");$("dmPhotoPreview").classList.remove("show");$("dmAnimatePhoto").disabled=true}
  $("dmPhotoInput").addEventListener("change",async()=>{
    const file=$("dmPhotoInput").files?.[0];if(!file){clearAnimationPhoto();return}
    if(!["image/jpeg","image/png","image/webp"].includes(file.type)){setStatus("Tumia picha ya JPG, PNG au WEBP.");clearAnimationPhoto();return}
    if(file.size>5*1024*1024){setStatus("Picha imezidi 5 MB. Chagua picha ndogo.");clearAnimationPhoto();return}
    try{animationPhoto=await readAnimationPhoto(file);animationPhotoName=file.name;$("dmPhotoPreview").src=animationPhoto;$("dmPhotoPreview").classList.add("show");$("dmAnimatePhoto").disabled=false;setStatus("Picha iko tayari. Andika movement unayotaka kisha ubonyeze Animate uploaded picture.")}catch(e){clearAnimationPhoto();setStatus(e.message)}
  });
  $("dmClearPhoto").addEventListener("click",clearAnimationPhoto);
  $("dmAnimatePhoto").addEventListener("click",async()=>{
    if(!animationPhoto||busy)return;
    const motion=$("dmPhotoMotion").value.trim()||"The subject makes a small natural movement, looks toward the camera and gently smiles. Preserve the same identity, face, hairstyle, clothing and scene composition.";
    busy=true;$("dmAnimatePhoto").disabled=true;frames=[];renderFrames();
    let videoId=null;
    try{
      setStatus("Submitting your reference picture to the connected DRIPSCALLION GPU runner...");
      const submitted=await post("/video",{prompt:"Animate the supplied reference image as one continuous natural scene. "+motion+" Preserve the subject's identity, face shape, skin tone, hairstyle, clothing and proportions. Do not redesign or beautify the person. Keep the original scene recognizable. Smooth coherent movement, natural timing, stable camera unless the instruction requests camera motion.",seconds:6,image:animationPhoto});
      videoId=submitted.videoId;if(!videoId)throw new Error("The video runner did not return a job ID.");
      setStatus("Picture animation queued. Waiting for the GPU runner...");
      await waitForVideo(videoId,1);
      const frame=frames[0];
      const url=frame?.videoUrl;
      if(!url)throw new Error("The runner finished but did not return a video URL.");
      const response=await fetch(url,{mode:"cors",cache:"no-store"});
      if(!response.ok)throw new Error("The MP4 could not be fetched from the runner.");
      const blob=await response.blob();if(!blob.size)throw new Error("The generated MP4 is empty.");
      if(photoAnimationBlobUrl)URL.revokeObjectURL(photoAnimationBlobUrl);photoAnimationBlobUrl=URL.createObjectURL(blob);if(frames[0]){frames[0].videoUrl=photoAnimationBlobUrl;frames[0].videoId=null;renderFrames();}
      download(safeName(animationPhotoName.split(".").slice(0,-1).join(".")||"dripscallion-photo-animation")+".mp4",blob);
      setStatus("Photo animation MP4 imepakuliwa. Temporary runner file cleanup imeombwa.");
      try{await fetch(API+"/video/status?video_id="+encodeURIComponent(videoId),{method:"DELETE",cache:"no-store"})}catch{}
    }catch(e){const detail=String(e?.message||e||"");setStatus("Photo animation haikukamilika: "+(!detail||detail==="null"||detail==="undefined"?"Video engine haikutoa maelezo ya kosa. Angalia kama WAN Space iko online na ujaribu tena baadaye.":detail))}
    finally{busy=false;$("dmAnimatePhoto").disabled=!animationPhoto}
  });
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
If Visual direction is Clean 2D cartoon animation, use polished hand-drawn 2D character animation with appealing natural human and animal designs, expressive faces, consistent character model sheets, clean linework, layered painted backgrounds, smooth frame-to-frame movement, convincing body mechanics and professional cinematic composition. Avoid crude stick figures, circle-head designs or rough visuals. If Visual direction is Cinematic 3D animation (original characters), treat this as a premium feature-animation production: fully 3D CGI characters (humans and/or animals as the story requires), original non-infringing designs, expressive readable faces, appealing but believable anatomy, detailed hair/fur/cloth materials, physically coherent movement, carefully staged character acting, richly modeled environments, cinematic composition, motivated camera movement, atmospheric depth, high-quality global illumination and polished feature-film lighting. Maintain exact character model identity, proportions, wardrobe, colours and scale across every scene. Do not imitate named copyrighted characters or existing movie designs. Write every action so it can be animated in 3D.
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
      setStatus("Screenplay imekamilika. Andaa scene prompts za text-to-video; huhitaji kupakia picha.");
    }catch(e){
      const message=String(e?.message||e||"");
      if(/4006|daily free allocation|10,000 neurons|Workers Paid plan/i.test(message)){
        const title=(idea.match(/^.{1,70}/)||["DRIPSCALLION Original Movie"])[0].replace(/[.!?]+$/,"");
        const settingText=setting;
        const cast=characters;
        const requirements=rules;
        const sceneSeeds=[
          ["The opening","Introduce the world, the main character and the central problem."],
          ["The first turning point","An unexpected event changes the character's plans and raises the stakes."],
          ["The challenge","The characters face a difficult obstacle and reveal what matters to them."],
          ["The setback","A new complication tests their choices and relationships."],
          ["The climax","The main character makes a decisive choice and confronts the central problem."],
          ["The resolution","Show the consequences, resolve the main conflict and end with a memorable final moment."]
        ];
        const languageLine=language==="English"?"Write dialogue in natural English.":language==="Kiswahili sanifu"?"Andika mazungumzo kwa Kiswahili sanifu cha kawaida.":language==="Kenyan Sheng"?"Andika mazungumzo kwa Sheng ya Kenya inayosikika ya kawaida.":language==="Kiswahili cha Pwani"?"Andika mazungumzo kwa Kiswahili cha Pwani.":"Use the selected languages naturally and keep each character's language consistent.";
        latestTitle=title;
        latest="# "+title+"\n\n**DRIPSCALLION AI MOVIE STUDIO — Offline screenplay draft**\n\n**Genre:** "+genre+"  \n**Target runtime:** "+duration+" minutes  \n**Languages:** "+language+"  \n**Visual style:** "+look+"  \n**Setting:** "+settingText+"\n\n## Story premise\n"+idea+"\n\n## Character direction\n"+cast+"\n\n## Production requirements\n"+requirements+"\n\n## Screenplay draft\n\n"+sceneSeeds.map((item,i)=>"### SCENE "+(i+1)+" — "+item[0]+"\n**Location:** "+settingText+"\n**Action:** "+item[1]+" Build this beat directly from the user's movie idea: "+idea+" Keep character appearance, clothing, props and location continuity consistent.\n\n**Dialogue direction:** "+languageLine+" Use "+accent+" and "+speechSpeed+" delivery, with "+acting.toLowerCase()+".\n\n**Sample exchange:**\n**CHARACTER A:** This is where everything changes. We need to decide what happens next.\n**CHARACTER B:** Then let's face it together. One step at a time.\n\n**Video-action brief:** Show continuous visible movement, natural gestures and expressions, purposeful camera movement, and a clear beginning-to-end action.\n\n**Still-frame prompt:** "+look+" cinematic composition showing the key moment of this scene in "+settingText+". Original fictional characters, consistent wardrobe and appearance, realistic lighting, detailed environment, no text or captions.").join("\n\n")+"\n\n## Important note\nThis is an offline structured draft because Cloudflare AI has reached its daily free neuron allocation. It is not an AI-generated final screenplay; edit the scene details and dialogue before rendering.";
        $("dmResult").textContent=latest; $("dmOutput").classList.add("show"); $("dmFrames").disabled=false; $("dmSave").disabled=false; $("dmDownload").disabled=false;
        setStatus("Cloudflare AI free allocation imeisha. Nimeunda offline screenplay draft bila kutumia neurons au kulipisha. Unaweza kuihariri, kisha kuandaa scene prompts.");
      }else setStatus("Hitilafu: "+message);
    }
    finally{busy=false; $("dmGenerate").disabled=false}
  });
  $("dmFrames").addEventListener("click",async()=>{
    if(!latest||busy)return;
    busy=true;$("dmFrames").disabled=true;$("dmVideo").disabled=true;frames=[];
    try{
      setStatus("Inaandaa scenes ndani ya browser yako. Hakuna Cloudflare AI request, hakuna picha...");
      const screenplay=latest.trim();
      const sceneHeading=/^\s*(?:SCENE\s+\d+|\d+\s*[.)-]\s*(?:INT\.|EXT\.|INTERIOR|EXTERIOR)|INT\.|EXT\.)[^\n]*$/gim;
      const headings=[...screenplay.matchAll(sceneHeading)];
      let sections=[];
      if(headings.length>=2){
        for(let i=0;i<headings.length;i++){
          const from=headings[i].index;
          const to=i+1<headings.length?headings[i+1].index:screenplay.length;
          const part=screenplay.slice(from,to).trim();
          if(part)sections.push(part);
        }
      }else{
        const paragraphs=screenplay.split(/\n\s*\n/).map(x=>x.trim()).filter(x=>x.length>80);
        const usable=paragraphs.filter(x=>!/^\s*(?:[1-7][.)]|MOVIE TITLE|LOGLINE|STORY SUMMARY|CHARACTER BIBLE|WORLD AND LOCATION BIBLE|CONTINUITY CHECKLIST)/i.test(x));
        const source=usable.length?usable:screenplay.split(/(?<=[.!?])\s+/).filter(x=>x.trim().length>35);
        const chunkSize=Math.ceil(source.length/6);
        for(let i=0;i<source.length;i+=chunkSize)sections.push(source.slice(i,i+chunkSize).join("\n"));
      }
      if(!sections.length)throw new Error("Screenplay haina scene/action text ya kutosha. Tengeneza screenplay kwanza.");
      if(sections.length>120)throw new Error("Screenplay ina scenes zaidi ya 120. Gawa screenplay katika sehemu zisizozidi 120 kwa render moja.");
      // Render only real screenplay scenes. Never duplicate the last scene to pad a fixed count.
      const selected=sections;
      const look=$("dmLook")?.value||"Cinematic 3D animation (original characters)";
      const style=look.toLowerCase().includes("2d")
        ?"Polished 2D animated video, consistent character designs, clean linework, expressive acting, layered moving backgrounds, smooth frame-to-frame motion."
        :"Cinematic 3D animated video, original consistent 3D characters, detailed modeled environment, expressive natural acting, coherent body mechanics, cloth and hair motion, cinematic lighting.";
      frames=selected.map((part,i)=>{
        const clean=part.replace(/\s+/g," ").trim().slice(0,3900);
        const prompt="Generate a continuous 6-second TEXT-TO-VIDEO scene directly from this screenplay excerpt. "+style+" Show visible movement throughout the clip, not a still image, slideshow or montage. Preserve character identity, wardrobe, props, location and story continuity. Use natural human movement and believable camera motion. No captions or written text. Do not invent dialogue; use only dialogue present in the excerpt.\nSCREENPLAY EXCERPT: "+clean;
        return {sceneId:"scene_"+String(i+1).padStart(3,"0"),title:"Scene "+(i+1),prompt,sourceExcerpt:clean,characterIds:[],audioCues:{}};
      });
      renderFrames();
      setStatus("Scenes 6 zimeandaliwa ndani ya browser bila kutumia Cloudflare AI neurons. Sasa unaweza kujaribu Generate & assemble MP4; video rendering bado inahitaji Movie Orchestrator GPU engine iliyounganishwa.");
      $("dmSave").disabled=false;
    }catch(e){frames=[];renderFrames();setStatus("Scene preparation imesimama: "+e.message)}
    finally{busy=false;$("dmFrames").disabled=!latest}
  });
  async function downloadVideoClip(frame,button){
    if(!frame?.videoUrl||button.disabled)return;
    button.disabled=true;button.textContent="Preparing download...";
    try{
      const response=await fetch(frame.videoUrl,{mode:"cors",cache:"no-store"});
      if(!response.ok)throw new Error("Video file could not be downloaded ("+response.status+").");
      const blob=await response.blob();
      if(!blob.size)throw new Error("The video file is empty.");
      const filename=safeName(latestTitle)+"-"+safeName(frame.title||"scene")+".mp4";
      download(filename,blob);
      if(frame.videoId){
        try{
          const cleanup=await fetch(API+"/video/status?video_id="+encodeURIComponent(frame.videoId),{method:"DELETE",cache:"no-store"});
          if(!cleanup.ok)setStatus("Video imepakuliwa. Temporary cleanup haikukamilika; engine inaweza kuondoa file kwa expiry policy.");
          else setStatus("Video imepakuliwa. Temporary job cleanup imeombwa.");
        }catch{setStatus("Video imepakuliwa. Temporary cleanup haikufikiwa; engine itahitaji expiry policy.")}
      }else setStatus("Video clip imeandaliwa kwa download.");
    }catch(error){
      setStatus("Download imeshindikana: "+error.message+". Hakikisha video engine inaruhusu browser kupakua file (CORS).");
    }finally{button.disabled=false;button.textContent="Download video clip"}
  }
  async function getVideoStatus(videoId){
    const response=await fetch(API+"/video/status?video_id="+encodeURIComponent(videoId),{cache:"no-store"});
    const data=await response.json().catch(()=>({error:"Unreadable video status response."}));
    if(!response.ok)throw new Error(data.error||("Video status failed ("+response.status+")."));
    return data;
  }
  function wait(ms){return new Promise(resolve=>setTimeout(resolve,ms))}
  async function waitForVideo(videoId,sceneNumber){
    const deadline=Date.now()+20*60*1000;
    let connectionFailures=0;
    while(Date.now()<deadline){
      await wait(8000);
      let data;
      try{
        data=await getVideoStatus(videoId);
        connectionFailures=0;
      }catch(error){
        const message=String(error?.message||error||"");
        const transient=error instanceof TypeError||/network|connection|fetch|timeout|timed out|temporar|502|503|504/i.test(message);
        if(!transient)throw error;
        connectionFailures++;
        if(connectionFailures>8)throw new Error("Video job "+videoId+" ilitumwa, lakini connection imekatika mara nyingi. Job inaweza bado kuwa inaendelea; jaribu kuangalia status tena badala ya kutuma picha upya.");
        setStatus("Connection imekatika kwa muda. Video job bado inafuatiliwa; najaribu kuunganisha tena ("+connectionFailures+"/8)...");
        await wait(Math.min(30000,5000*connectionFailures));
        continue;
      }
      const state=String(data.status||"processing").toLowerCase();
      if(data.url){if(!frames[sceneNumber-1])frames[sceneNumber-1]={title:"Uploaded picture animation"};frames[sceneNumber-1].videoUrl=data.url;frames[sceneNumber-1].videoId=videoId;renderFrames();return data.url;}
      if(["failed","error","cancelled","canceled"].includes(state))throw new Error("Video scene "+sceneNumber+" failed: "+(data.error||state));
      setStatus("Video scene "+sceneNumber+": "+state+"...");
    }
    throw new Error("Video scene "+sceneNumber+" is taking too long. Job ID: "+videoId+". Check provider status later.");
  }
  function wait(ms){return new Promise(resolve=>setTimeout(resolve,ms))}
  async function waitForMovie(movieId){
    const deadline=Date.now()+6*60*60*1000;
    while(Date.now()<deadline){
      await wait(10000);
      const {data:{session}}=await supabaseClient.auth.getSession();
      if(!session?.access_token)throw new Error("Please log in again to check this movie job.");
      const response=await fetch(API+"/movie/status?movie_id="+encodeURIComponent(movieId),{cache:"no-store",headers:{"Authorization":"Bearer "+session.access_token}});
      const data=await response.json().catch(()=>({error:"Movie status response was unreadable."}));
      if(!response.ok)throw new Error(data.error||("Movie status failed ("+response.status+")."));
      setStatus("Movie render: "+(data.status||"processing")+" · "+Number(data.completed_scenes||0)+"/"+Number(data.total_scenes||frames.length)+" scenes completed.");
      if(data.status==="failed")throw new Error(data.error||"Movie rendering failed.");
      if(data.status==="completed")return data;
    }
    throw new Error("Movie rendering is still running. Check the movie job status later.");
  }
  $("dmVideo").textContent="3. Generate scene video clips (free GPU)";
  $("dmVideo").addEventListener("click",async()=>{
    if(!frames.length||busy)return;
    busy=true;$("dmVideo").disabled=true;$("dmFrames").disabled=true;
    let movieId=null;
    try{
      finalMovieUrl=null;currentMovieId=null;
      setStatus("Submitting movie scenes to the configured DRIPSCALLION movie engine. GPU capacity and scene duration determine render time.");
      const submitted=await post("/movie",{title:latestTitle,scenes:frames.map(frame=>({prompt:String(frame.prompt||frame.title).slice(0,5000),seconds:6}))});
      movieId=submitted.movieId;
      if(!movieId)throw new Error("The movie engine did not return a job ID.");
      currentMovieId=movieId;
      setStatus("Movie job queued. Rendering scenes and assembling the final MP4...");
      const result=await waitForMovie(movieId);
      if(submitted.movieMode==="assembled_mp4"){
        const {data:{session}}=await supabaseClient.auth.getSession();
        if(!session?.access_token)throw new Error("Please log in again to retrieve the completed movie.");
        const fileResponse=await fetch(API+"/movie/file?movie_id="+encodeURIComponent(movieId),{headers:{"Authorization":"Bearer "+session.access_token},cache:"no-store"});
        if(!fileResponse.ok){const data=await fileResponse.json().catch(()=>({}));throw new Error(data.error||("Final MP4 retrieval failed ("+fileResponse.status+")."));}
        const movieBlob=await fileResponse.blob();
        if(!movieBlob.size)throw new Error("The assembled movie file is empty.");
        finalMovieUrl=URL.createObjectURL(movieBlob);
        renderFrames();
        setStatus("Final MP4 is ready. Play it or download the complete movie. Temporary render files expire automatically.");
      }else{
        (result.video_urls||[]).forEach((url,index)=>{if(frames[index])frames[index].videoUrl=url;});
        renderFrames();
        setStatus("Video scene clips completed: "+(result.video_urls||[]).length+". The free preview returns separate clips, not one assembled MP4.");
      }
    }catch(e){setStatus("Movie render stopped: "+e.message)}
    finally{busy=false;$("dmVideo").disabled=!frames.length;$("dmFrames").disabled=!latest}
  });
  $("dmSave").addEventListener("click",()=>{
    if(!latest)return;const projects=readProjects();const projectFrames=frames.map(({videoUrl,videoId,...frame})=>frame);projects.unshift({id:Date.now(),title:latestTitle,createdAt:new Date().toISOString(),idea:$("dmIdea").value.trim(),content:latest,frames:projectFrames});
    try{localStorage.setItem(STORE_KEY,JSON.stringify(projects.slice(0,12)));setStatus("Project imehifadhiwa kwenye browser hii.");renderProjects()}
    catch{setStatus("Hifadhi imeshindikana. Screenplay bado unaweza kuipakua. Picha nyingi zinaweza kutumia nafasi kubwa ya kifaa.")}
  });
  $("dmDownload").addEventListener("click",()=>{if(latest)download(safeName(latestTitle)+".md",new Blob([latest],{type:"text/markdown;charset=utf-8"}))});
})();
