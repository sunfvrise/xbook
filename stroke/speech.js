(() => {
  const nav = document.querySelector("#topics");
  const modules = new Map();
  const memory = new Map();
  const textSize = document.querySelector("#text-size");
  function resizeText(value) {
    const size = ["1","1.25","1.5","2"].includes(value) ? value : "1";
    document.documentElement.style.fontSize = `${112.5 * Number(size)}%`;
    document.documentElement.toggleAttribute("data-large-text", Number(size) >= 1.5);
    textSize.value = size;
  }
  try { resizeText(localStorage.getItem("xbook-reader-size")); } catch { resizeText("1"); }
  textSize.onchange = () => {
    resizeText(textSize.value);
    try { localStorage.setItem("xbook-reader-size", textSize.value); } catch {}
  };
  let active, index;
  function element(tag, text, parent) {
    const el = document.createElement(tag);
    el.textContent = text;
    parent.append(el);
    return el;
  }
  function createCard(section, title, sub, intro) {
    const card = document.createElement("article");
    card.className = "card";
    element("small",sub,card);
    element("h3",title,card);
    element("p",intro,card);
    section.querySelector(".cards").append(card);
    return card;
  }
  function reference(card, source, label) {
    const p = element("p","",card);
    p.className = "ref";
    element("a",label,p).href = `#${source}-source`;
  }
  for (const section of document.querySelectorAll(".module")) {
    const id = section.id;
    if (id === "speech") {
      for (const [key,title,description,,lines] of dialogues) {
        const card = createCard(section,title,description.includes("：") ? description.split("：")[0] : "生活对话",description);
        card.dataset.lesson = key;
        element("div","",card).className = "player";
        const transcript = element("details","",card);
        element("summary","展开文字稿",transcript);
        lines.forEach(line => element("p",line,transcript));
        reference(card,"speech","沟通策略依据与示范说明");
      }
    } else for (const [title,intro,...steps] of extraCases[id]) {
      const card = createCard(section,title,extraCases.tags[title] || (id === "mood" ? "日常支持" : "生活动作"),intro);
      const stop = steps.pop(), list = element("ol","",card);
      steps.forEach(s => element("li",s,list));
      element("p",stop,card).className = "note";
      reference(card,id === "mood" ? "mood" : "movement","训练类别依据 · 本站生活示例");
    }
    const cards = [...section.querySelectorAll(".card")];
    for (const card of cards) {
      const source = id === "upper-limb" ? "shoulder" : id === "lower-limb" ? "falls" : id === "speech" ? "communication" : null;
      if (source) {
        const ref = card.querySelector(".ref");
        ref.append(document.createTextNode(" · "));
        element("a", id === "upper-limb" ? "肩部保护" : id === "lower-limb" ? "防跌与复评" : "支持性沟通", ref).href = `#${source}-source`;
      }
      if (card.querySelector("h3").textContent === "把身体累和心里烦分开说")
        card.querySelector(".ref a").href = "#fatigue-source";
      if (id === "upper-limb" || id === "lower-limb") {
        const intro = card.querySelector(":scope > p");
        intro.classList.add("prerequisite");
        const label = document.createElement("b");
        label.textContent = "开始前";
        intro.prepend(label);
      }
      if (id === "speech") {
        const tip = document.createElement("p");
        tip.className = "practice-tip";
        tip.textContent = "可以说、写或指认。一次一句，等对方回应；累了就停。";
        card.querySelector(".player").before(tip);
        const note = document.createElement("p");
        note.className = "note";
        note.textContent = card.dataset.lesson === "pain"
          ? "真的出现肩痛加重时，停止动作并联系团队复核；突然脸歪、单侧无力或言语变化，立即呼救。"
          : card.dataset.lesson === "scene-007"
          ? "这段只演示如何表达时间。真实出现突发症状时立即呼救，不等到复诊再说。"
          : card.dataset.lesson === "scene-015"
          ? "这段只适用于已知的镜片污渍。新出现视力变化请就医；突发看不清或重影，立即呼救。"
          : "这些是沟通示范，可随时暂停。持续比平时困难，请言语治疗师复评；突发言语变化立即呼救。";
        card.querySelector(".ref").before(note);
      }
    }
    cards.forEach(c => c.remove());
    const intro = section.querySelector(":scope > p");
    const caution = document.createElement("details");
    element("summary","适用条件与注意事项",caution);
    intro.before(caution); caution.append(intro);
    const container = section.querySelector(".cards");
    for (const p of [...section.children].filter(n => n.tagName === "P")) caution.append(p);
    container.after(caution);
    modules.set(id,{section,cards,container});
    section.hidden = true;
  }
  const pager = document.createElement("nav");
  pager.className = "pager"; pager.setAttribute("aria-label","案例翻页");
  pager.innerHTML = `<button type="button" data-prev aria-label="上一张练习">‹ 上一张</button><span class="position"></span><button type="button" data-next aria-label="下一张练习">下一张 ›</button>`;
  const prev = pager.querySelector("[data-prev]"), next = pager.querySelector("[data-next]");
  const quickPager = document.createElement("div");
  quickPager.className = "quick-page";
  quickPager.innerHTML = `<div class="seek-label"><label for="card-seek">快速翻页</label><output id="seek-position" for="card-seek"></output></div><input id="card-seek" type="range" min="1" max="1" value="1" step="1" aria-describedby="seek-help"><p class="seek-title"></p><p id="seek-help">拖动选页，松手跳转</p>`;
  const seek = quickPager.querySelector("input");
  function previewPage(n) {
    const cards = modules.get(active).cards;
    const title = cards[n].querySelector("h3").textContent;
    quickPager.querySelector("output").textContent = `${n+1} / ${cards.length}`;
    quickPager.querySelector(".seek-title").textContent = title;
    seek.setAttribute("aria-valuetext", `第 ${n+1} 张，共 ${cards.length} 张。${title}`);
    seek.style.setProperty("--progress", `${cards.length > 1 ? n / (cards.length - 1) * 100 : 0}%`);
  }
  // Preview while dragging; mount media and write history only after release.
  seek.oninput = () => previewPage(Number(seek.value)-1);
  seek.onchange = () => {
    const n = Number(seek.value)-1;
    if (n !== index) go(active,n,false);
  };
  const icons = {
    "upper-limb":'<path d="M7.5 12.5V6.8a1.3 1.3 0 0 1 2.6 0v4.1-6.2a1.3 1.3 0 0 1 2.6 0v6-5a1.3 1.3 0 0 1 2.6 0v5.4-3.8a1.3 1.3 0 0 1 2.6 0v6.4c0 4-2.4 6.5-6 6.5-2.2 0-3.5-.9-5-2.9l-3-4.2a1.45 1.45 0 0 1 2.2-1.8l2.3 2.1"/>',
    "lower-limb":'<circle cx="14" cy="4" r="1.6"/><path d="m6 12 3-1 3-4 3 4 3 1m-6-4-1 6 4 3 2 4m-6-7-2 4-4 3"/>',
    speech:'<path d="M3 11h2m2-4v9m3-12v16m4-14v12m4-10v8m3-5h1"/>',
    mood:'<path d="M12 20S3 15 3 9.5a4.7 4.7 0 0 1 9-1.9 4.7 4.7 0 0 1 9 1.9C21 15 12 20 12 20Z"/>'
  };
  const announce = element("span","",nav.parentNode);
  announce.className = "sr-only"; announce.setAttribute("role","status");
  function player(card) {
    const host = card.querySelector(".player");
    if (!host || host.childElementCount) return;
    const base = `../resources/speech/${card.dataset.lesson}`;
    host.innerHTML = `<p class="media-label">听一段示范 <span>普通话女声 · 合成</span></p><video controls playsinline preload="none" aria-label="对话示范视频" src="${base}.mp4"><track kind="captions" src="${base}.vtt" srclang="zh" label="中文" default></video>
      <details><summary>只听音频与调速</summary><audio controls preload="none" aria-label="普通话示范" src="${base}.m4a"></audio><label>播放速度 <select><option value=".75">0.75 倍</option><option value="1" selected>正常</option><option value="1.25">1.25 倍</option></select></label></details>`;
    const media = [...host.querySelectorAll("audio,video")];
    host.querySelector("select").onchange = e => media.forEach(m => m.playbackRate = Number(e.target.value));
    media.forEach(m => {
      m.onplay = () => media.filter(other => m !== other).forEach(other => other.pause());
      m.onerror = () => { if (!host.querySelector("[role=status]")) element("p","暂时无法播放，可以先看文字稿。",host).setAttribute("role","status"); };
    });
  }
  function show(id, n, align) {
    const m = modules.get(id);
    n = Number.isInteger(n) && n >= 0 && n < m.cards.length ? n : 0;
    const old = modules.get(active);
    old?.container.querySelectorAll("audio,video").forEach(el => el.pause());
    if (old && old !== m) { old.container.replaceChildren(); old.section.hidden = true; }
    const direction = active===id && index>n ? -1 : 1;
    active = id; index = n; memory.set(id,n);
    const card = m.cards[n];
    player(card); m.container.replaceChildren(card); m.section.hidden = false;
    if (id !== "speech" && !card.querySelector("img,video")) {
      RehabScenes.mount(card, window.strokeScenes[card.querySelector("h3").textContent],
        card.querySelector("ol,.note,.ref"));
    } else RehabScenes.deactivate();
    if (pager.parentElement !== m.section) m.container.before(pager,quickPager);
    const heading=card.querySelector("h3");
    if (!card.querySelector(".card-head")) {
      const head=document.createElement("header");head.className="card-head";
      const badge=document.createElement("span");badge.className="glyph";badge.setAttribute("aria-hidden","true");
      badge.innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${icons[id]}</svg>`;
      card.prepend(head);head.append(badge,card.querySelector("small"),heading);
    }
    pager.querySelector(".position").textContent=`${n+1} / ${m.cards.length}`;
    seek.max = String(m.cards.length); seek.value = String(n+1);
    quickPager.hidden = m.cards.length < 2;
    previewPage(n);
    if (old && !matchMedia("(prefers-reduced-motion: reduce)").matches)
      card.animate?.([{transform:`translateX(${direction*26}px)`,opacity:.65},{transform:"none",opacity:1}],{duration:195,easing:"ease-out"});
    document.title=`${heading.textContent} · 康复百科`;
    prev.disabled = !n; next.disabled = n === m.cards.length-1;
    for (const a of nav.querySelectorAll("a")) {
      if (a.hash === "#"+id) a.setAttribute("aria-current","true"); else a.removeAttribute("aria-current");
    }
    announce.textContent = `第 ${n+1} 张，共 ${m.cards.length} 张。${card.querySelector("h3").textContent}`;
    window.dispatchEvent(new Event("casechange"));
    if (align) {
      heading.tabIndex=-1;heading.focus({preventScroll:true});
      if (pager.getBoundingClientRect().top < nav.getBoundingClientRect().bottom) {
        // A sticky nav's visual position is not its original document position.
        // Align the section below it so the pager and new title remain visible.
        const target = getComputedStyle(nav).position === "sticky" ? m.section : nav;
        target.scrollIntoView({block:"start"});
      }
    }
  }
  function go(id,n,align = true) {
    if (n < 0 || n >= modules.get(id).cards.length) return;
    const hash = `#${id}${n ? "/"+(n+1) : ""}`;
    if (location.hash !== hash) history.pushState(null,"",hash);
    show(id,n,align);
  }
  function route(initial) {
    const [id,num] = location.hash.slice(1).split("/");
    if (modules.has(id)) show(id,Number(num || 1)-1,!initial);
    else if (!id || id==="catalog") show("upper-limb",0,false);
    else if (initial) show("upper-limb",0,false);
  }
  nav.addEventListener("click",e => {
    const a = e.target.closest("a");
    if (a) { e.preventDefault(); const id = a.hash.slice(1); go(id,memory.get(id) || 0); }
  });
  prev.onclick = () => go(active,index-1); next.onclick = () => go(active,index+1);
  window.addEventListener("hashchange",() => route(false));
  document.addEventListener("keydown",e=>{
    if(e.altKey||e.metaKey||e.ctrlKey||e.target.closest("a,button,video,audio,select,input,textarea,details,[contenteditable]"))return;
    if(e.key==="ArrowRight"||e.key==="ArrowLeft"){e.preventDefault();go(active,index+(e.key==="ArrowRight"?1:-1));}
  });
  let touch;
  function release() {
    if(touch) touch.card.style.transform="";
    touch=null;
  }
  const main = document.querySelector("main");
  main.addEventListener("touchstart",e => {
    release();
    const card=e.target.closest(".card");
    if(e.touches.length===1 && card && e.touches[0].clientX > 24 &&
       e.touches[0].clientX < innerWidth-24 && !e.target.closest("a,video,audio,button,select,details")) {
      touch={card,x:e.touches[0].clientX,y:e.touches[0].clientY};
    }
  },{passive:true});
  main.addEventListener("touchmove",e=>{
    if(!touch)return;
    if(e.touches.length!==1){release();return;}
    const dx=e.touches[0].clientX-touch.x,dy=e.touches[0].clientY-touch.y;
    if(Math.abs(dy)>12 && Math.abs(dy)>Math.abs(dx)){release();return;}
    if(Math.abs(dx)>12 && Math.abs(dx)>2*Math.abs(dy) && !matchMedia("(prefers-reduced-motion:reduce)").matches)
      touch.card.style.transform=`translateX(${Math.max(-48,Math.min(48,dx*.32))}px)`;
  },{passive:true});
  main.addEventListener("touchcancel",release);
  main.addEventListener("touchend",e => {
    if (!touch) return;
    const dx = e.changedTouches[0].clientX-touch.x, dy = e.changedTouches[0].clientY-touch.y;
    release();
    if (Math.abs(dx)>65 && Math.abs(dx)>2*Math.abs(dy)) go(active,index+(dx<0?1:-1));
  },{passive:true});
  const sources=document.querySelector(".sources");
  const info=document.createElement("details");info.className="sources";
  element("summary",sources.querySelector("h2").textContent,info);
  info.append(...sources.querySelectorAll("p"));sources.replaceWith(info);
  function revealSource(){
    const target=document.getElementById(location.hash.slice(1));
    if(target && info.contains(target)){info.open=true;target.scrollIntoView({block:"start"});}
  }
  window.addEventListener("hashchange",revealSource);
  route(true);revealSource();
})();
