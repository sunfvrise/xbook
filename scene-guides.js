/* Original vector scene cues. These depict objects and preparation, not joint motion. */
(() => {
  const shapes = {
    target: '<circle cx="50" cy="50" r="32"/><circle cx="50" cy="50" r="17"/><circle cx="50" cy="50" r="4" class="solid"/>',
    cup: '<path d="M24 27h43v43q0 12-12 12H36q-12 0-12-12Z"/><path d="M67 34h9q15 0 12 15t-21 12"/><path d="M29 21h33"/>',
    cloth: '<path d="M16 24h68v52H16Z"/><path d="M23 31h54v38H23Z"/><path d="M50 25v50" stroke-dasharray="4 5"/>',
    paper: '<path d="M24 12h40l15 16v60H24Z"/><path d="M64 12v17h15M35 44h30M35 56h30M35 68h19"/>',
    cards: '<rect x="14" y="17" width="52" height="61" rx="6"/><rect x="30" y="28" width="52" height="61" rx="6"/><path d="M40 62l11-15 10 11 10-7"/>',
    ball: '<circle cx="50" cy="50" r="29"/><path d="M26 35q30 0 42 38M35 23q0 34 42 36"/>',
    box: '<path d="M15 39l34-17 37 17-37 18ZM15 39v35l34 16 37-16V39M49 57v33"/>',
    lid: '<path d="M14 48l36-18 36 18-36 18Z"/><path d="M14 48v8l36 18 36-18v-8"/>',
    book: '<path d="M50 25q-18-13-38-5v58q20-8 38 5 18-13 38-5V20q-20-8-38 5ZM50 25v58M23 34l16 4M23 47l16 4M61 38l16-4M61 51l16-4"/>',
    zipper: '<path d="M30 10v80M69 10v80M39 14h21M39 26h21M39 38h21M39 50h21M39 62h21M39 74h21M39 86h21"/><rect x="40" y="38" width="19" height="26" rx="5"/>',
    button: '<circle cx="50" cy="50" r="30"/><circle cx="41" cy="42" r="3"/><circle cx="59" cy="42" r="3"/><circle cx="41" cy="58" r="3"/><circle cx="59" cy="58" r="3"/>',
    strap: '<rect x="14" y="43" width="73" height="26" rx="6"/><path d="M46 43V28q0-10 12-10h27v25M23 53h15M23 60h15"/>',
    sleeve: '<path d="M20 15h48l13 57-50 12Z"/><path d="M28 65l50-11M31 76l49-11"/>',
    socks: '<path d="M16 14h24v38l14 16q8 14-7 18-7 2-14-4L16 64ZM61 14h22v37l10 15M18 26h20M63 26h18"/>',
    scarf: '<path d="M22 14h24v65H22ZM46 14h25v50H46M22 80v8M30 80v8M39 80v8M47 65v9M57 65v9M67 65v9"/>',
    hanger: '<path d="M43 22q0-16 14-13 13 7 0 19l-7 8v7L12 68q-5 7 5 7h66q10 0 5-7L50 43"/>',
    hat: '<path d="M23 60V42q0-23 27-23t27 23v18M12 60q38-17 76 0v11q-38-10-76 0Z"/>',
    pocket: '<path d="M22 31h56v42L50 88 22 73Z"/><path d="M28 43h44M32 31V14h28l11 17"/>',
    bag: '<path d="M19 38h62l-5 46H24ZM35 38V24q15-22 30 0v14"/>',
    spoon: '<ellipse cx="50" cy="28" rx="17" ry="21"/><path d="M45 48v37q5 8 10 0V48"/>',
    coaster: '<ellipse cx="50" cy="54" rx="34" ry="25"/><ellipse cx="50" cy="54" rx="24" ry="16"/>',
    clip: '<path d="M25 76l28-59q7-10 14-3t2 16L43 82q-5 9-13 4t-4-13l24-48M44 42l18 9"/>',
    bowl: '<ellipse cx="50" cy="35" rx="36" ry="12"/><path d="M14 35q2 47 36 47t36-47"/>',
    tray: '<rect x="12" y="27" width="76" height="51" rx="12"/><rect x="22" y="37" width="56" height="31" rx="6"/>',
    sponge: '<rect x="17" y="27" width="66" height="47" rx="12"/><circle cx="31" cy="43" r="3"/><circle cx="59" cy="55" r="5"/><circle cx="72" cy="39" r="3"/><circle cx="36" cy="63" r="3"/>',
    ring: '<ellipse cx="50" cy="50" rx="32" ry="24"/><ellipse cx="50" cy="50" rx="20" ry="13"/>',
    bookmark: '<path d="M33 12h34v76L50 74 33 88Z"/>',
    pen: '<path d="M24 78l6-19L67 16q8-6 15 6L44 68ZM30 59l14 9M64 20l14 10M24 78l11-4"/>',
    calendar: '<rect x="15" y="21" width="70" height="64" rx="7"/><path d="M15 39h70M31 12v18M68 12v18M31 51h5M48 51h5M65 51h5M31 68h5M48 68h5M65 68h5"/>',
    stamp: '<path d="M40 54V34q-16-25 10-25t10 25v20l18 7v19H22V61Z"/><path d="M22 71h56"/>',
    label: '<path d="M12 29h49l27 23-27 24H12Z"/><circle cx="71" cy="52" r="4"/><path d="M24 43h29M24 58h20"/>',
    envelope: '<rect x="10" y="25" width="80" height="54" rx="5"/><path d="M11 27l39 30 39-30M11 77l26-26M89 77 63 51"/>',
    ruler: '<path d="M13 34h74v28H13ZM24 34v15M36 34v8M48 34v15M60 34v8M72 34v15"/>',
    remote: '<rect x="30" y="8" width="40" height="84" rx="12"/><circle cx="50" cy="25" r="6"/><path d="M42 45v16M58 45v16M41 77h18"/>',
    phone: '<rect x="26" y="6" width="48" height="88" rx="9"/><path d="M36 16h28M44 84h12"/><rect x="34" y="31" width="32" height="34" rx="4"/><path d="M36 59l10-12 8 7 9-14"/>',
    slider: '<rect x="9" y="27" width="82" height="47" rx="9"/><path d="M23 51h54"/><circle cx="50" cy="51" r="8"/>',
    keyboard: '<rect x="7" y="24" width="86" height="53" rx="6"/><path d="M19 37h9M37 37h9M55 37h9M73 37h9M19 51h9M37 51h9M55 51h9M73 51h9M28 66h44"/>',
    tablet: '<path d="M14 19h72v53H14ZM39 73l-9 13h53L69 73"/><path d="M24 30h52v31H24Z"/>',
    cable: '<path d="M24 12v15q0 20 32 15t23 26q-8 22-43 12T16 54M19 10h10v9H19ZM10 46h13v10H10Z"/>',
    bell: '<rect x="24" y="11" width="52" height="79" rx="9"/><circle cx="50" cy="54" r="17"/>',
    knob: '<circle cx="50" cy="54" r="27"/><path d="M50 53l14-17M16 27l5 6M50 10v10M84 27l-5 6"/>',
    blocks: '<rect x="10" y="43" width="38" height="39" rx="5"/><circle cx="72" cy="34" r="22"/><path d="M60 63h29v21H60Z"/>',
    post: '<ellipse cx="50" cy="81" rx="33" ry="10"/><path d="M42 80V25q8-13 16 0v55"/><ellipse cx="50" cy="52" rx="31" ry="12"/>',
    bottle: '<path d="M38 11h24v19l14 17v37H24V47l14-17ZM38 22h24M24 55h52M24 73h52"/>',
    puzzle: '<path d="M12 27h28q-7-17 8-17t8 17h29v28q-18-7-18 8t18 8v19H56q7-17-8-17t-8 17H12V66q18 7 18-8T12 50Z"/>',
    photo: '<rect x="12" y="16" width="76" height="69" rx="5"/><circle cx="34" cy="35" r="7"/><path d="M17 76l25-29 16 19 13-13 13 18"/>',
    ribbon: '<path d="M14 22h72v60H14Z"/><circle cx="38" cy="43" r="8"/><circle cx="64" cy="43" r="8"/><path d="M20 69q-9-37 18-26t26 0q20-12 15-29"/>',
    flower: '<path d="M50 63v27M50 81q-26-23-27-6 15 13 27 6M50 71q25-22 26-8-11 12-26 8"/><path d="M50 22q-15-22-22-4-9 4 3 18-28-3-19 14 0 13 23 6-2 24 15 14 16 10 15-14 23 7 23-6 9-17-19-14 12-14 3-18-7-18-22 4Z"/>',
    chess: '<path d="M12 13h76v75H12ZM37 13v75M62 13v75M12 38h76M12 63h76"/><circle cx="50" cy="51" r="10" class="solid"/>',
    clay: '<ellipse cx="50" cy="56" rx="34" ry="22"/><path d="M17 60q32 29 66 0"/>',
    chair: '<path d="M23 13h47v48H23ZM18 44v21h61V44M25 66v23M71 66v23M30 29h33"/>',
    feet: '<path d="M24 19q-15 4-12 31l4 34h22V55q10-35-14-36ZM67 19q-15 4-12 31l4 34h22V55q10-35-14-36Z"/>',
    walker: '<path d="M20 89l7-62q1-11 12-11h22q12 0 13 11l7 62M26 40h48M24 58h51M18 89h8M75 89h8M38 16v15M61 16v15"/>',
    rail: '<path d="M10 35h80v13H10ZM24 48v32M75 48v32M15 80h18M66 80h18"/>',
    people: '<circle cx="31" cy="28" r="12"/><circle cx="72" cy="28" r="12"/><path d="M11 79V61q20-32 40 0v18M52 79V61q20-32 40 0v18M23 69h16M64 69h16"/>',
    route: '<path d="M17 81V50q0-22 26-22h39" stroke-dasharray="6 6"/><path d="M70 16l14 12-14 12"/><circle cx="17" cy="81" r="6"/>',
    door: '<path d="M15 86V12h62v74M28 86V24l36 10v52ZM12 87h78"/><circle cx="55" cy="60" r="3"/>',
    lamp: '<path d="M24 44l12-29h28l12 29ZM50 45v35M31 86h38M17 55l-7 8M83 55l7 8"/>',
    check: '<rect x="19" y="16" width="64" height="75" rx="6"/><path d="M35 16v-5h30v5M30 38l5 5 9-12M52 38h19M30 62l5 5 9-12M52 62h19M31 80h39"/>',
    stop: '<path d="M30 13h40l18 19v38L70 89H30L12 70V32Z"/><path d="M41 34v34M59 34v34"/>',
    mirror: '<rect x="18" y="9" width="64" height="82" rx="16"/><path d="M33 49l26-25M41 67l26-25"/>',
    weather: '<circle cx="31" cy="29" r="13"/><path d="M31 6V1M9 29H2M15 12l-5-5M47 12l5-5M24 66q-20-8-7-24 8-8 20-1 7-23 27-13 9 6 9 18 25-4 18 15-3 5-13 5ZM36 78l-4 9M55 78l-4 9M74 78l-4 9"/>',
    heart: '<path d="M50 82 17 49Q-3 16 25 14q16-1 25 15 9-16 25-15 28 2 8 35Z"/>',
    chat: '<path d="M12 17h76v52H42L23 85V69H12Z"/><path d="M26 33h48M26 48h33"/>',
    quiet: '<path d="M15 40h18l25-22v66L33 63H15ZM73 40l17 23M90 40 73 63"/>',
    music: '<path d="M39 70V25l44-12v45M39 39l44-12"/><ellipse cx="25" cy="74" rx="14" ry="10"/><ellipse cx="69" cy="64" rx="14" ry="10"/>',
    plant: '<path d="M28 63h44l-8 26H36ZM50 62V24M50 44Q16 47 15 16q31-1 35 28M50 53q34 0 35-31-32 0-35 31"/>',
    clinician: '<circle cx="50" cy="24" r="15"/><path d="M18 91V61q32-33 64 0v30M39 49l11 16 11-16M50 65v26M66 64v15M59 72h14"/>',
    phonecall: '<path d="M25 12l17 19-12 13q9 19 26 27l13-13 19 17q-6 21-25 13Q25 74 12 39q-6-19 13-27Z"/>',
    moon: '<path d="M68 13q-43 6-25 43 11 19 37 11-19 32-49 13Q2 59 18 29q16-23 50-16Z"/>'
  };
  const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let active, visible = false, choice = null;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  try {
    const saved = localStorage.getItem("xbook-scene-motion");
    if (saved === "play" || saved === "pause") choice = saved;
  } catch {}
  const wantsMotion = () => choice === "play" || (choice !== "pause" && !reduced.matches);
  function sync() {
    if (!active) return;
    active.dataset.running = String(wantsMotion() && visible && !document.hidden);
    active.querySelector("button").textContent = wantsMotion() ? "暂停图示" : "播放图示";
  }
  const observer = "IntersectionObserver" in window ? new IntersectionObserver(rows => {
    for (const row of rows) if (row.target === active) { visible = row.isIntersecting; sync(); }
  }, {threshold: 0.1}) : null;
  reduced.addEventListener("change", sync);
  document.addEventListener("visibilitychange", sync);

  function activate(figure) {
    if (active === figure) { sync(); return; }
    if (active && active !== figure) {
      active.dataset.running = "false";
      observer?.unobserve(active);
    }
    active = figure;
    visible = !observer;
    observer?.observe(figure);
    sync();
  }
  function mount(host, spec, before = null) {
    if (!spec) return;
    let figure = host.querySelector(".scene-guide");
    if (!figure) {
      const [left, right, leftLabel, rightLabel, caption, mode = "attention"] = spec;
      if (!shapes[left] || !shapes[right]) throw Error("Unknown scene symbol");
      figure = document.createElement("figure");
      figure.className = "scene-guide";
      figure.dataset.mode = mode;
      figure.dataset.running = "false";
      const label = mode === "choice" ? "表达选择" : mode === "prepare" ? "场景准备" : "物品与方向";
      figure.innerHTML = `<div class="scene-toolbar"><span>${label}</span><button type="button">播放图示</button></div>
        <svg class="scene-art" viewBox="0 0 400 172" role="img" aria-label="${escape(`${leftLabel}；${rightLabel}。${caption}`)}">
          <rect class="scene-tile tile-left" x="10" y="10" width="150" height="150" rx="24"/>
          <rect class="scene-tile tile-right" x="240" y="10" width="150" height="150" rx="24"/>
          <g class="scene-symbol" transform="translate(35 32)"><g class="scene-object">${shapes[left]}</g></g>
          <g class="scene-symbol" transform="translate(265 32)">${shapes[right]}</g>
          <g class="scene-connector">${mode === "choice" || mode === "prepare"
            ? '<path d="M186 85h28M200 71v28"/>'
            : '<path class="scene-flow" d="M178 85h43"/><path d="m212 76 10 9-10 9"/>'}</g>
        </svg>
        <div class="scene-labels"><span>${escape(leftLabel)}</span><span>${escape(rightLabel)}</span></div>
        <figcaption>${escape(caption)}</figcaption>`;
      figure.querySelector("button").onclick = () => {
        choice = wantsMotion() ? "pause" : "play";
        try { localStorage.setItem("xbook-scene-motion", choice); } catch {}
        sync();
      };
      host.insertBefore(figure, before);
    }
    activate(figure);
    return figure;
  }
  function deactivate() {
    if (active) { active.dataset.running = "false"; observer?.unobserve(active); }
    active = null; visible = false;
  }
  window.RehabScenes = {mount, deactivate};
})();
