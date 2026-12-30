(() => {
  const root = new URL(".",document.currentScript.src);
  const usage = document.querySelector("[data-usage]");
  const clear = document.querySelector("[data-clear]");
  function unavailable() { if (usage) usage.textContent = "当前浏览器无法使用离线空间。"; }
  if (!isSecureContext || location.protocol === "file:" || !("serviceWorker" in navigator)) return unavailable();
  const sw = navigator.serviceWorker;
  const pending = new Set();
  function flush() {
    if (!sw.controller || !navigator.onLine || !pending.size) return;
    sw.controller.postMessage({type:"warm",keys:[...pending]});
    pending.clear();
  }
  function visitCase() {
    const card = document.querySelector(".module:not([hidden]) .card[data-lesson]");
    if (card) for (const ext of ["mp4","m4a","vtt"]) pending.add(`resources/speech/${card.dataset.lesson}.${ext}`);
    flush();
  }
  window.addEventListener("casechange",visitCase);
  visitCase();
  // The ankle page rebuilds media when the stage or exercise dialog changes.
  // Observe the actual media, not every asset attached to an off-screen stage.
  if (document.querySelector("#stage-panel")) {
    function seen(el) {
      const src = el.currentSrc || el.src || el.querySelector("source")?.src;
      if (src?.startsWith(root.href+"resources/media/")) pending.add(decodeURIComponent(src.slice(root.href.length)));
      flush();
    }
    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(rows => {
        for (const row of rows) if (row.isIntersecting) seen(row.target);
      });
      const walk = (node,fn) => {
        if (node.nodeType !== 1) return;
        if (node.matches("img,video")) fn(node);
        node.querySelectorAll("img,video").forEach(fn);
      };
      walk(document.body,el => observer.observe(el));
      new MutationObserver(rows => rows.forEach(row => {
        row.removedNodes.forEach(n => walk(n,el => observer.unobserve(el)));
        row.addedNodes.forEach(n => walk(n,el => observer.observe(el)));
      })).observe(document.body,{subtree:true,childList:true});
    }
    document.addEventListener("playing",e => { if (e.target.matches("video")) seen(e.target); },true);
  }
  async function space(type) {
    if (!usage || !sw.controller) return;
    const channel = new MessageChannel();
    channel.port1.onmessage = ({data}) => {
      channel.port1.close();
      if (!data.ok) return unavailable();
      usage.textContent = `本机已使用 ${(data.used/1e6).toFixed(2)} MB / 500 MB`;
      clear.disabled = !data.used;
    };
    sw.controller.postMessage({type},[channel.port2]);
  }
  usage?.closest("details")?.addEventListener("toggle",e => { if (e.target.open) space("status"); });
  clear?.addEventListener("click",() => space("clear"));
  sw.addEventListener("controllerchange",() => { visitCase(); space("status"); });
  window.addEventListener("online",visitCase);
  sw.register(new URL("sw.js",root),{scope:root.href,updateViaCache:"none"})
    .then(() => sw.ready).then(() => { flush(); space("status"); }).catch(unavailable);
})();
