// Each instance belongs to one review component. Its dialog and hints share the
// browser's top layer, even when the diagram lives in a clipped shadow root.
function attachReviewPopover(panel, closeButton, onDismiss, signal, fallbackAnchor) {
  const dialog = document.createElement("dialog");
  dialog.className = "review-dialog";
  dialog.setAttribute("aria-labelledby", panel.getAttribute("aria-labelledby"));
  dialog.setAttribute("closedby","any");
  panel.before(dialog);
  dialog.append(panel);
  closeButton.hidden = false;
  const title = panel.querySelector('[tabindex="-1"]');
  title?.setAttribute("autofocus","");
  let anchor = null, opened = false, pressedOutside = false;

  function finish(restore) {
    if (!opened) return;
    opened = false;
    const source = anchor;
    anchor = null;
    onDismiss();
    const target = source?.isConnected && source.getClientRects().length ? source : fallbackAnchor?.();
    if (restore) target?.focus({preventScroll:true});
    window.dispatchEvent(new Event("luz-review-dismiss"));
  }
  function close(restore = false) {
    if (!opened) return;
    if (typeof dialog.close === "function" && dialog.open) dialog.close();
    else dialog.removeAttribute("open");
    finish(restore);
  }
  function show(source, resetScroll = true) {
    if (!opened || !anchor?.isConnected) anchor = source;
    if (!opened) {
      window.dispatchEvent(new CustomEvent("luz-review-popup",{detail:dialog}));
      opened = true;
      if (typeof dialog.showModal === "function") dialog.showModal();
      else { dialog.setAttribute("open",""); dialog.setAttribute("aria-modal","true"); }
      title?.focus({preventScroll:true});
    }
    if (resetScroll) { panel.scrollTop = 0; dialog.scrollTop = 0; }
  }
  function outside(event) {
    if (event.target !== dialog) return false;
    const rect = dialog.getBoundingClientRect();
    return event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom;
  }
  closeButton.addEventListener("click", () => close(true), {signal});
  dialog.addEventListener("cancel", e => { e.preventDefault(); close(true); }, {signal});
  dialog.addEventListener("close", () => { if (!dialog.open) finish(true); }, {signal});
  dialog.addEventListener("pointerdown", e => { pressedOutside = outside(e); }, {signal});
  dialog.addEventListener("click", e => { if (pressedOutside && outside(e)) close(true); pressedOutside = false; }, {signal});
  window.addEventListener("luz-review-popup", e => { if (e.detail !== dialog) close(); }, {signal});
  if (typeof dialog.showModal !== "function") document.addEventListener("keydown", e => {
    if (opened && e.key === "Escape") { e.preventDefault(); close(true); }
  }, {signal});
  signal.addEventListener("abort", () => close(), {once:true});
  return {show,close};
}

function attachReviewHints(root, describe, preview, signal) {
  const style = document.createElement("style");
  style.textContent = [
    ".review-dialog{box-sizing:border-box;position:fixed;inset:0;margin:auto;width:min(760px,calc(100vw - 28px));max-width:none;height:fit-content;max-height:84vh;max-height:min(84dvh,850px);overflow:auto;overscroll-behavior:contain;padding:0;border:1px solid var(--review-line,#c2cbdd);border-radius:16px;color:var(--review-ink,#1b2841);background:#fff;box-shadow:0 24px 80px #16233c42}",
    ".review-dialog:not([open]){display:none}.review-dialog::backdrop{background:rgba(20,30,49,.36)}",
    ":host .review-dialog .detail{display:block;box-sizing:border-box;width:100%;padding:0 24px 22px;border:0;border-radius:0;max-height:none;overflow:visible;background:white;color:inherit;font-size:15px;line-height:1.6}",
    ":host .review-dialog :is(.popup-head,.detail-head){position:sticky;top:0;z-index:2;background:#fff;border-bottom:1px solid #dae1ec;padding:13px 0;margin-bottom:10px}",
    ":host .review-dialog :is(#detail-name,#detail-title){font-size:clamp(18px,2vw,23px);line-height:1.35}",
    ".review-dialog :focus-visible,.review-tip:focus-visible{outline:2px solid #435da4;outline-offset:2px}",
    ".review-tip{box-sizing:border-box;position:fixed;inset:auto;margin:0;width:max-content;max-width:min(320px,calc(100vw - 24px));padding:11px 14px;background:#fff;color:#223349;border:1px solid #c8d3e4;border-radius:10px;box-shadow:0 6px 24px #13213b26;z-index:12;text-align:left;white-space:normal;overflow-wrap:anywhere;font:14px/1.48 'Microsoft YaHei',system-ui,sans-serif}",
    ".review-tip[hidden]{display:none!important}.review-tip strong,.review-tip span{display:block}.review-tip strong{font-size:15px;color:#253b6b;margin-bottom:4px}.review-tip span+span{margin-top:3px}",
    "@media(max-width:600px){:host .review-dialog .detail{padding:0 15px 16px}.review-dialog{width:calc(100vw - 24px);border-radius:12px;max-height:86dvh}}",
    "@media(prefers-reduced-motion:no-preference){.review-dialog[open]{animation:review-enlarge .19s cubic-bezier(.2,.7,.2,1)}@keyframes review-enlarge{from{opacity:.55;transform:scale(.965)}to{opacity:1;transform:scale(1)}}}"
  ].join("\n");
  root.append(style);
  const tips = new Map();
  let active = null, anchor = null, timer = 0, movingTip = false, pending = null;

  function copy(tip, key) {
    const [heading, ...lines] = describe(key);
    tip.replaceChildren(...[heading,...lines.filter(Boolean)].map((value,index) => {
      const part = document.createElement(index ? "span" : "strong");
      part.textContent = value;
      return part;
    }));
  }
  function bind(target, key) {
    let tip = tips.get(key);
    if (!tip) {
      tip = document.createElement("div");
      tip.hidden = true;
      tip.className = "review-tip";
      tip.setAttribute("role","tooltip");
      tip.setAttribute("popover","manual");
      tip.id = "review-hint-" + tips.size;
      copy(tip,key);
      root.append(tip);
      tips.set(key,tip);
    }
    target.dataset.hint = key;
    target.setAttribute("aria-describedby",tip.id);
  }
  function dismiss() {
    clearTimeout(timer); pending = null;
    if (active) {
      const tip = tips.get(active);
      if (tip.hidePopover && tip.matches(":popover-open")) tip.hidePopover();
      tip.hidden = true;
      active = null; anchor = null; movingTip = false;
      preview?.(null);
    }
  }
  function position(target, tip, point) {
    const rect = target.getBoundingClientRect();
    const label = target.querySelector(".sp-label-hit:not([hidden])")?.getBoundingClientRect();
    const width = document.documentElement.clientWidth, height = window.innerHeight;
    const box = tip.getBoundingClientRect(), gap = 5;
    const x = point ? point.x : rect.left + rect.width / 2;
    const bottom = point ? point.y + 9 : Math.max(rect.bottom, label?.bottom ?? rect.bottom);
    const top = point ? point.y - 9 : Math.min(rect.top, label?.top ?? rect.top);
    tip.style.left = Math.max(8, Math.min(width-box.width-8,x-box.width/2)) + "px";
    const y = bottom + gap + box.height <= height - 8 ? bottom + gap : top - gap - box.height;
    tip.style.top = Math.max(8,Math.min(height-box.height-8,y)) + "px";
  }
  function show(target, point) {
    if (!target?.isConnected || !target.getClientRects().length || target.getAttribute("aria-expanded") === "true" || root.querySelector("dialog[open]")) return;
    const key = target.dataset.hint;
    if (active !== key) dismiss();
    active = key; anchor = target; pending = null;
    const tip = tips.get(key);
    copy(tip,key); tip.hidden = false;
    if (tip.showPopover && !tip.matches(":popover-open")) tip.showPopover();
    position(target,tip,point);
    preview?.(key);
  }
  function start(target, delay, point) {
    clearTimeout(timer);
    if (active === target.dataset.hint && anchor === target) return;
    if (active) dismiss();
    pending = target;
    timer = setTimeout(() => show(target,point),delay);
  }
  function leave() {
    clearTimeout(timer); pending = null;
    timer = setTimeout(() => { if (!movingTip) dismiss(); },180);
  }
  const targetOf = e => e.target.closest?.("[data-hint]");
  root.addEventListener("pointerover", e => {
    if (e.pointerType === "touch" || e.buttons) return;
    if (e.target.closest?.(".review-tip")) { movingTip = true; clearTimeout(timer); return; }
    const target = targetOf(e);
    if (target && !target.contains(e.relatedTarget)) start(target,180,target.hasAttribute("data-wire") ? {x:e.clientX,y:e.clientY} : null);
  }, {signal});
  root.addEventListener("pointerout", e => {
    const tip = e.target.closest?.(".review-tip"), target = targetOf(e);
    if (tip && !tip.contains(e.relatedTarget)) { movingTip = false; leave(); }
    else if (target && !target.contains(e.relatedTarget)) leave();
  }, {signal});
  root.addEventListener("focusin", e => {
    const target = targetOf(e);
    if (target?.matches(":focus-visible") && !root.querySelector("dialog[open]")) start(target,100,null);
  }, {signal});
  root.addEventListener("focusout", e => { if (targetOf(e)) leave(); }, {signal});
  root.addEventListener("pointerdown", dismiss, {signal});
  window.addEventListener("luz-review-popup",dismiss,{signal});
  window.addEventListener("luz-review-dismiss",dismiss,{signal});
  document.addEventListener("keydown", e => { if (e.key === "Escape" && (active || pending)) dismiss(); },{signal});
  window.addEventListener("resize",dismiss,{signal});
  document.addEventListener("scroll",() => {
    const target = anchor || pending;
    if (target && root.activeElement === target && target.matches(":focus-visible")) {
      const bounds = target.getBoundingClientRect();
      if (bounds.bottom > 0 && bounds.top < window.innerHeight && bounds.right > 0 && bounds.left < window.innerWidth) {
        if (active) position(target,tips.get(active),null);
        return;
      }
    }
    dismiss();
  },{capture:true,signal});
  signal.addEventListener("abort",dismiss,{once:true});
  return {bind,dismiss};
}

function attachReviewHeader(root, signal) {
  const style = document.createElement("style");
  style.textContent = `
    .review-header { position:relative; z-index:7; display:flex; align-items:center; gap:12px; min-height:58px; padding:8px 15px 8px 19px; background:var(--review-paper); border-bottom:1px solid var(--review-line); border-radius:13px 13px 0 0; }
    .review-header > slot { flex:0 0 auto; }
    .review-header :is(.scope,.review-views) { position:relative; display:flex; gap:2px; align-items:center; padding:2px; min-width:0; background:var(--review-hover); border-radius:8px; }
    .review-header :is(.scope,.review-views) button { position:relative; z-index:1; min-height:32px; padding:4px 12px; border:0; border-radius:6px; background:transparent; color:var(--review-muted); font-size:14px; font-weight:560; white-space:nowrap; }
    .review-header :is(.scope,.review-views) button:hover { color:var(--review-ink); }
    .review-header :is(.scope,.review-views) button[aria-pressed="true"] { color:var(--review-press); font-weight:650; }
    .review-selection { position:absolute; top:2px; bottom:2px; left:0; pointer-events:none; border-radius:6px; background:var(--review-paper); box-shadow:0 1px 3px var(--review-shadow); }
    @media (prefers-reduced-motion:no-preference) { .review-selection[data-ready] { transition:transform .18s ease,width .18s ease; } }
    .review-menu { position:relative; }
    .review-menu > summary { display:flex; align-items:center; justify-content:center; gap:6px; padding:5px 10px; min-height:36px; border-radius:7px; list-style:none; cursor:pointer; color:var(--review-accent); font-size:14px; white-space:nowrap; }
    .review-menu > summary::-webkit-details-marker { display:none; }
    .review-menu[open] > summary,.review-menu > summary:hover { background:var(--review-hover); }
    .review-menu > summary:focus-visible,.review-header button:focus-visible { outline:2px solid var(--review-ink); outline-offset:2px; }
    .review-menu > summary svg { pointer-events:none; width:18px; height:18px; }
    .review-menu-panel { position:absolute; z-index:8; inset:calc(100% + 7px) 0 auto auto; width:min(320px,calc(100vw - 46px)); max-height:min(60vh,430px); overflow:auto; display:grid; gap:11px; padding:14px; border:1px solid var(--review-line); border-radius:11px; color:var(--review-ink); background:var(--review-paper); box-shadow:0 8px 24px var(--review-shadow); }
    .review-menu[data-above] > .review-menu-panel { inset-block:auto calc(100% + 7px); }
    .review-menu:not([open]) > .review-menu-panel { display:none; }
    .review-menu-panel button { border:0; background:var(--review-hover); color:var(--review-accent); font-weight:500; }
    .review-menu-panel button:is(:hover,[aria-pressed="true"]) { background:var(--review-current); color:var(--review-press); }
    .review-menu-panel .tools { gap:5px; }
    @container (max-width:640px) {
      .review-header { padding:5px 8px 7px 12px; column-gap:6px; row-gap:3px; flex-wrap:wrap; }
      .review-header :is(.scope,.review-views) button { min-height:40px; padding-inline:10px; }
      .review-menu > summary { min-width:44px; min-height:44px; padding-inline:7px; }
    }
  `;
  root.append(style);
  for (const group of root.querySelectorAll(".review-header :is(.scope,.review-views)")) {
    const selection = document.createElement("span");
    selection.className = "review-selection";
    selection.setAttribute("aria-hidden","true");
    group.prepend(selection);
    function position() {
      const current = group.querySelector('button[aria-pressed="true"]:not([hidden])');
      if (!current?.offsetWidth) return;
      selection.style.width = current.offsetWidth + "px";
      selection.style.transform = "translateX(" + current.offsetLeft + "px)";
      requestAnimationFrame(() => selection.toggleAttribute("data-ready",true));
    }
    const changes = new MutationObserver(position);
    const layout = new ResizeObserver(position);
    changes.observe(group,{childList:true,subtree:true,attributes:true,attributeFilter:["aria-pressed","hidden"]});
    layout.observe(group);
    signal.addEventListener("abort",() => { changes.disconnect(); layout.disconnect(); },{once:true});
  }
  const disclosures = [...root.querySelectorAll(".review-menu")];
  function positionMenu(menu) {
    const panel = menu.querySelector(".review-menu-panel");
    const anchor = panel.offsetParent?.getBoundingClientRect();
    if (!anchor) return;
    const below = window.innerHeight - anchor.bottom - 17;
    const above = anchor.top - 17;
    const flip = below < Math.min(280,panel.scrollHeight) && above > below;
    menu.toggleAttribute("data-above",flip);
    panel.style.maxHeight = Math.max(96,Math.min(430,flip ? above : below)) + "px";
  }
  for (const menu of disclosures) {
    menu.addEventListener("toggle", () => {
      if (!menu.open) return;
      for (const other of disclosures) if (other !== menu) other.open = false;
      positionMenu(menu);
    }, {signal});
  }
  function positionOpenMenu(event) {
    const menu = disclosures.find(item => item.open);
    if (menu && !event.composedPath().includes(menu)) positionMenu(menu);
  }
  document.addEventListener("scroll",positionOpenMenu,{capture:true,passive:true,signal});
  window.addEventListener("resize",positionOpenMenu,{signal});
  document.addEventListener("pointerdown", event => {
    for (const menu of disclosures) {
      if (menu.open && !event.composedPath().includes(menu)) menu.open = false;
    }
  }, {capture:true,signal});
  root.addEventListener("keydown", event => {
    if (event.key !== "Escape") return;
    const menu = event.target.closest(".review-menu[open]");
    if (!menu) return;
    menu.open = false;
    event.preventDefault();
    event.stopPropagation();
    menu.querySelector("summary").focus();
  }, {signal});
  window.addEventListener("luz-review-popup", () => {
    for (const menu of disclosures) menu.open = false;
  }, {signal});
}
