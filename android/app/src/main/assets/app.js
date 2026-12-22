const KEY = "eyev_demo_v2";
const sample = [
  {id:"v1",title:"Building a Better Digital Future",channel:"eyev Studio",category:"Tech",description:"A short introduction to ideas, creativity and technology.",url:"https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4",thumb:"",views:12400,likes:320,dislikes:8,comments:[]},
  {id:"v2",title:"Beautiful Nature in 4K",channel:"Visual World",category:"Entertainment",description:"Relax and enjoy this nature video.",url:"https://www.w3schools.com/html/mov_bbb.mp4",thumb:"",views:8900,likes:210,dislikes:4,comments:[]},
  {id:"v3",title:"Learn Something New Today",channel:"Daily Learning",category:"Education",description:"Small steps lead to big progress.",url:"https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4",thumb:"",views:5400,likes:145,dislikes:2,comments:[]},
  {id:"v4",title:"Gaming Highlights — Best Moments",channel:"Play Zone",category:"Gaming",description:"A collection of fun gaming moments.",url:"https://www.w3schools.com/html/mov_bbb.mp4",thumb:"",views:22000,likes:710,dislikes:13,comments:[]},
  {id:"v5",title:"Music for a Calm Evening",channel:"Sound Space",category:"Music",description:"Music and moments to slow down.",url:"https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4",thumb:"",views:7600,likes:188,dislikes:5,comments:[]}
];
function load(){
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (saved) return {...saved, videos: saved.videos || sample, history:saved.history||[], liked:saved.liked||[], subs:saved.subs||[], watchLater:saved.watchLater||[]};
  } catch {}
  return {videos:sample,history:[],liked:[],subs:[],watchLater:[]};
}
let db=load(), page="home", category="All", current=null;
const $=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmt=n=>Intl.NumberFormat("en",{notation:n>=1000?"compact":"standard",maximumFractionDigits:1}).format(n||0);
function save(){localStorage.setItem(KEY,JSON.stringify(db))}
function thumb(v){return v.thumb?`<img class="thumb" src="${esc(v.thumb)}" alt="" onerror="this.style.display='none'">`:`<div class="thumb placeholder"><span>▶</span><small>${esc(v.category||"VIDEO")}</small></div>`}
function card(v){return `<article class="video-card" data-watch="${esc(v.id)}">${thumb(v)}<div class="card-info"><div class="avatar">${esc((v.channel||"E").slice(0,1).toUpperCase())}</div><div class="card-copy"><h3>${esc(v.title)}</h3><div class="muted">${esc(v.channel)}<br>${fmt(v.views)} views · ${esc(v.category)}</div></div></div></article>`}
function nav(){document.querySelectorAll(".nav").forEach(b=>b.classList.toggle("active",b.dataset.page===page))}
function empty(title,desc){return `<div class="empty"><strong>${title}</strong>${desc}</div>`}
function render(){
  nav(); const app=$("#app");
  if(page==="home"||page==="search"){
    const q=page==="search"?(new URLSearchParams(location.search).get("q")||""):"";
    const list=db.videos.filter(v=>(category==="All"||v.category===category)&&(!q||(v.title+" "+v.channel+" "+v.category).toLowerCase().includes(q.toLowerCase())));
    app.innerHTML=`${page==="search"?`<h1 class="page-title">Search results for “${esc(q)}”</h1>`:`<div class="chips">${["All","Tech","Music","Gaming","Education","Entertainment","Sports","News","Other"].map(c=>`<button class="chip ${category===c?"active":""}" data-category="${c}">${c}</button>`).join("")}</div><h1 class="page-title">Discover videos</h1>`}<div class="grid">${list.map(card).join("")}</div>${list.length?"":empty("No videos found","Try another search or category, or add a video.")}`;
  } else if(page==="watch"){
    const v=db.videos.find(x=>x.id===current); if(!v){page="home";return render()}
    if(!db.history.includes(v.id)){db.history.unshift(v.id);db.history=db.history.slice(0,100);v.views++;save()}
    const liked=db.liked.includes(v.id), saved=db.watchLater.includes(v.id), subscribed=db.subs.includes(v.channel);
    app.innerHTML=`<div class="watch-layout"><section><div class="player"><video controls playsinline src="${esc(v.url)}" poster="${esc(v.thumb)}"></video></div><h1 class="watch-title">${esc(v.title)}</h1><div class="muted">${fmt(v.views)} views · ${esc(v.category)}</div><div class="actions"><button class="action ${liked?"selected":""}" id="like">♡ ${fmt(v.likes)} Like</button><button class="action" id="dislike">👎 ${fmt(v.dislikes)} Dislike</button><button class="action" id="share">↗ Share</button><button class="action ${saved?"selected":""}" id="save">▣ ${saved?"Saved":"Watch later"}</button></div><div class="channel-row"><div class="avatar">${esc(v.channel.slice(0,1).toUpperCase())}</div><div><strong>${esc(v.channel)}</strong><span class="muted">eyev channel</span></div><button class="primary" id="subscribe" style="margin-left:auto">${subscribed?"Subscribed":"Subscribe"}</button></div><div class="description">${esc(v.description||"No description provided.")}</div><h2 class="section-title">Comments (${v.comments.length})</h2><form id="comment-form" class="comment-form"><input class="field" id="comment-name" placeholder="Your name" value="Guest"><textarea class="field" id="comment-text" rows="2" placeholder="Add a comment..." required></textarea><button class="primary" style="justify-self:end">Comment</button></form>${v.comments.slice().reverse().map(c=>`<div class="comment"><strong>${esc(c.name)}</strong><div class="muted">${esc(c.date)}</div><p>${esc(c.text)}</p></div>`).join("")}</section><aside><h2 class="section-title">Up next</h2><div class="related">${db.videos.filter(x=>x.id!==v.id).slice(0,8).map(card).join("")}</div></aside></div>`;
  } else {
    let ids=[],title="";
    if(page==="history"){ids=db.history;title="Watch history"}
    if(page==="liked"){ids=db.liked;title="Liked videos"}
    if(page==="saved"){ids=db.watchLater;title="Watch later"}
    if(page==="subscriptions"){ids=db.videos.filter(v=>db.subs.includes(v.channel)).map(v=>v.id);title="Subscriptions"}
    const list=ids.map(id=>db.videos.find(v=>v.id===id)).filter(Boolean);
    app.innerHTML=`<div class="subhead"><h1 class="page-title">${title}</h1>${page==="history"&&list.length?'<button class="danger" id="clear-history">Clear all</button>':""}${page==="saved"&&list.length?'<button class="danger" id="clear-saved">Clear all</button>':""}</div>${list.map(v=>`<div class="row-card" data-watch="${esc(v.id)}">${thumb(v)}<div><h3>${esc(v.title)}</h3><div class="muted">${esc(v.channel)} · ${fmt(v.views)} views</div><p class="muted">${esc(v.description)}</p></div></div>`).join("")}${list.length?"":empty("Nothing to show yet",page==="history"?"Videos you watch will appear here.":page==="liked"?"Videos you like will appear here.":page==="saved"?"Save videos to Watch later and find them here.":"Subscribe to a channel to see its videos here.")}`;
  }
}
function go(p){page=p;current=null;history.replaceState({}, "", location.pathname);render()}
document.addEventListener("click",e=>{
  const p=e.target.closest("[data-page]"); if(p){go(p.dataset.page);return}
  const cat=e.target.closest("[data-category]"); if(cat){category=cat.dataset.category;render();return}
  const watch=e.target.closest("[data-watch]"); if(watch){current=watch.dataset.watch;page="watch";history.replaceState({}, "", `?watch=${encodeURIComponent(current)}`);render();return}
});
$("#search-form").addEventListener("submit",e=>{e.preventDefault();const q=$("#search-input").value.trim();page="search";history.replaceState({}, "", `?q=${encodeURIComponent(q)}`);render()});
$("#add-open").onclick=()=>$("#add-dialog").showModal();
$("#add-close").onclick=$("#add-cancel").onclick=()=>$("#add-dialog").close();
$("#add-form").addEventListener("submit",e=>{
  e.preventDefault();const url=$("#video-url").value.trim(),title=$("#video-title").value.trim();
  if(!/^https?:\/\//i.test(url)||!title){alert("Please enter a valid video URL and title.");return}
  const v={id:"v"+Date.now(),title,channel:$("#video-channel").value.trim()||"Your Channel",category:$("#video-category").value,description:$("#video-description").value,thumb:$("#video-thumb").value,url,views:0,likes:0,dislikes:0,comments:[]};
  db.videos.unshift(v);save();$("#add-dialog").close();e.target.reset();$("#video-channel").value="Your Channel";page="home";render();
});
document.addEventListener("click",async e=>{
  if(e.target.id==="like"&&current){const v=db.videos.find(x=>x.id===current);if(db.liked.includes(v.id)){db.liked=db.liked.filter(x=>x!==v.id);v.likes=Math.max(0,v.likes-1)}else{db.liked.push(v.id);v.likes++}save();render()}
  if(e.target.id==="dislike"&&current){const v=db.videos.find(x=>x.id===current);v.dislikes++;save();render()}
  if(e.target.id==="share"&&current){const url=location.href.split("?")[0]+`?watch=${encodeURIComponent(current)}`;try{await navigator.clipboard.writeText(url);alert("Video link copied")}catch{prompt("Copy this video link:",url)}}
  if(e.target.id==="save"&&current){if(db.watchLater.includes(current))db.watchLater=db.watchLater.filter(x=>x!==current);else db.watchLater.unshift(current);save();render()}
  if(e.target.id==="subscribe"&&current){const v=db.videos.find(x=>x.id===current);if(db.subs.includes(v.channel))db.subs=db.subs.filter(x=>x!==v.channel);else db.subs.push(v.channel);save();render()}
  if(e.target.id==="clear-history"){db.history=[];save();render()}
  if(e.target.id==="clear-saved"){db.watchLater=[];save();render()}
});
document.addEventListener("submit",e=>{if(e.target.id==="comment-form"){e.preventDefault();const v=db.videos.find(x=>x.id===current),text=$("#comment-text").value.trim();if(!text)return;v.comments.push({name:$("#comment-name").value.trim()||"Guest",text,date:new Date().toLocaleString()});save();render()}});
const params=new URLSearchParams(location.search);
if(params.has("watch")){current=params.get("watch");page="watch"}else if(params.has("q"))page="search";
render();
