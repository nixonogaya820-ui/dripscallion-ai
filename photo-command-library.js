/* DRIPSCALLION AI — searchable Create Photo command library */
(()=>{
"use strict";
const groups=[
["Clones & duplicates",[
["/clones","Create several realistic duplicates of the same person, each clearly recognizable and with consistent identity."],
["/multiple clones","Add multiple realistic copies of the subject, arranged naturally at different depths."],
["/infinite clones","Create a long perspective sequence of repeated copies fading into the distance."],
["/army clones","Arrange many consistent copies in organized rows like a cinematic crowd."],
["/3D clones","Place realistic 3D-style duplicates in the scene while preserving the original person's identity."],
["/giant clones","Add oversized realistic duplicates in the distant background for a surreal scale effect."],
["/mini clones","Add small miniature copies of the subject around the main person."],
["/clones climbing","Show several consistent copies climbing a giant rope in a dramatic vertical composition."],
["/clones running","Show duplicate versions of the subject running through the scene in different positions."],
["/clones flying","Show duplicate versions floating through the scene in a clearly fictional, cinematic way."],
["/clones surrounding me","Arrange realistic duplicates around the main subject, keeping the original subject prominent."],
["/clones in different poses","Give each duplicate a distinct natural pose while keeping the same identity and outfit."]
]],
["Smoke & atmosphere",[
["/black smoke","Add thick, dramatic black smoke swirling behind and around the subject without obscuring the face."],
["/white smoke","Add soft white cinematic smoke around the background and edges."],
["/color smoke","Add vibrant coloured smoke clouds behind the subject."],
["/purple smoke","Add rich purple smoke with realistic depth and soft light."],
["/blue smoke","Add deep blue smoke drifting through the background."],
["/fog effect","Add subtle atmospheric fog with realistic depth."],
["/glowing particles","Add small cinematic glowing particles floating around the scene."],
["/electric aura","Add a subtle stylized electric energy aura around the subject."]
]],
["Backgrounds & locations",[
["/change background","Replace only the background; keep the subject, pose and clothing unchanged."],
["/luxury mansion","Place the subject in front of a realistic modern luxury mansion."],
["/Dubai city","Use a realistic Dubai skyline as the background."],
["/Nairobi city","Use a realistic Nairobi city skyline and urban atmosphere."],
["/Machakos town","Place the subject in a realistic Machakos town setting."],
["/pink studio","Create a clean professional pink photography studio background."],
["/white studio","Create a seamless bright white professional studio background."],
["/black studio","Create a deep black professional portrait studio background."],
["/beach","Place the subject on a realistic bright beach."],
["/rooftop","Place the subject on a modern city rooftop with a believable skyline."]
]],
["Professional photography",[
["/DSLR quality","Give the photo a natural professional DSLR look with realistic lens depth."],
["/8K quality","Improve fine detail and clarity while keeping the image photorealistic."],
["/sharp focus","Improve focus and fine detail without inventing facial features."],
["/professional lighting","Apply balanced professional portrait lighting and realistic shadows."],
["/natural skin texture","Preserve pores and natural skin texture; do not smooth or retouch the face."],
["/cinematic lighting","Apply cinematic but realistic lighting while preserving natural colours."],
["/HDR photography","Improve dynamic range gently without oversaturation or artificial effects."],
["/colour correction","Correct white balance and colours naturally."]
]],
["Clothing & accessories",[
["/change outfit","Change only the clothing as described by the user; keep face and body identity unchanged."],
["/black suit","Replace the outfit with a realistic, well-fitted black suit."],
["/white suit","Replace the outfit with a realistic, well-fitted white suit."],
["/streetwear","Use a modern streetwear outfit while preserving the person's identity."],
["/hoodie","Change the top to a realistic hoodie."],
["/sunglasses","Add realistic sunglasses without changing the face."],
["/gold chain","Add a realistic gold chain accessory."],
["/wristwatch","Add a realistic wristwatch."]
]],
["Cinematic & fantasy",[
["/superhero","Create a fictional superhero-style cinematic scene around the subject."],
["/floating in air","Create a believable fantasy effect of the subject floating above the ground."],
["/walking on clouds","Place the subject walking across soft clouds in a fantasy scene."],
["/underwater","Create a fictional underwater portrait scene with realistic lighting."],
["/space adventure","Place the subject in a cinematic outer-space environment."],
["/realistic 3D","Give the scene a polished realistic 3D cinematic treatment."],
["/movie poster","Compose the image like a professional cinematic movie poster; do not add text unless requested."]
]],
["Clone arrangements",[
["/clones in a circle","Arrange duplicates in a circle around the main subject."],
["/clones in a straight line","Arrange duplicates in a clear receding line behind the main subject."],
["/clones above me","Place duplicates at higher levels in the background, creating strong depth."],
["/clones sitting together","Show duplicates sitting together in a natural group arrangement."],
["/clones taking selfies","Show duplicates taking selfies together in a playful realistic scene."],
["/clones covering the background","Fill the background with many consistent duplicates while keeping the main subject clear."]
]],
["Protect my original identity",[
["/preserve my face","Preserve the exact original face and identity."],
["/keep original identity","Keep the same person, with no identity changes."],
["/keep original skin tone","Keep the original skin tone unchanged."],
["/keep original facial features","Keep eyes, nose, lips, jaw and facial structure unchanged."],
["/keep original hairstyle","Keep the original hairstyle and hairline unchanged."],
["/keep original body proportions","Keep the original body proportions and natural shape unchanged."],
["/no face reshaping","Do not reshape, beautify, slim or modify the face."],
["/photorealistic","Keep the final result convincingly photorealistic."]
]]
];
function init(){
 const host=document.getElementById("photoCommandGroups"),search=document.getElementById("photoCommandSearch");
 if(!host||!search)return;
 function render(){
  const q=search.value.trim().toLowerCase();host.replaceChildren();let count=0;
  groups.forEach(([name,items])=>{
   const matches=items.filter(([label,desc])=>(label+" "+desc+" "+name).toLowerCase().includes(q));
   if(!matches.length)return;count+=matches.length;
   const section=document.createElement("section"),heading=document.createElement("div"),list=document.createElement("div");
   heading.className="photo-command-category";heading.textContent=name;list.className="photo-command-list";
   matches.forEach(([label,description])=>{
    const button=document.createElement("button");button.type="button";button.className="photo-command-chip";button.textContent=label;button.title=description;
    button.addEventListener("click",()=>{
     const input=document.getElementById("messageInput");if(!input)return;
     input.value=input.value.trim()?input.value.trim()+"; "+description:description;
     input.focus();input.style.height="auto";input.style.height=Math.min(input.scrollHeight,180)+"px";
    });list.append(button);
   });section.append(heading,list);host.append(section);
  });
  if(!count){const empty=document.createElement("div");empty.className="photo-command-empty";empty.textContent="No matching commands. Try another keyword.";host.append(empty)}
 }
 search.addEventListener("input",render);render();
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();