/* The data foundation uses one coordinate model for WebGL, software projection,
   keyboard navigation and the object detail popover. */
const reviewGlyphs = {
  source: "M6 3.5h9l4 4V20H6ZM14 3.5V9h5M9 12h6M9 15.5h5",
  cost: "M5 3.5h14v17H5ZM8 7h8M8.5 12h1m4 0h1m-6 4h1m4 0h1",
  approval: "M5 5h3m8 0h3v15H5ZM9 3.5h6v4H9ZM8.5 13l2.4 2.4 4.7-5",
  delivery: "M3.5 8 12 3.5 20.5 8v9L12 21.5 3.5 17ZM3.5 8l8.5 4.6L20.5 8M12 12.6v8.9M8 5.6l8.6 4.7",
  scope: "M5 9V5h4m6 0h4v4m0 6v4h-4m-6 0H5v-4M12 9v6m-3-3h6",
  query: "M14.2 14.2l4.8 4.8M16 10.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0Z",
  result: "M4 5h16v14H4ZM7.5 15.5v-2m4.5 2v-6m4.5 6v-3.5",
  layer: "M3 8l9-4.3L21 8l-9 4.4ZM3 12l9 4.4 9-4.4M3 16l9 4.4 9-4.4"
};
function reviewSvg(name, attrs) {
  const node = document.createElementNS("http://www.w3.org/2000/svg",name);
  for (const [key,value] of Object.entries(attrs)) node.setAttribute(key,value);
  return node;
}
function reviewLayerIcon(glyph) {
  const icon = reviewSvg("svg",{viewBox:"0 0 24 24",fill:"none",stroke:"currentColor","stroke-width":1.7,"stroke-linejoin":"round","stroke-linecap":"round","aria-hidden":true});
  icon.append(reviewSvg("path",{d:reviewGlyphs[glyph] || reviewGlyphs.layer}));
  return icon;
}
function createReviewSpatial(host, options, signal) {
  const T = window.LzThree;
  const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const compactReview = options.compact === true;
  const accent = "#90adff", graphite = "#292c30";
  const scene = new T.Scene();
  scene.background = new T.Color(graphite);
  scene.fog = new T.Fog(graphite, 43, 79);
  const camera = new T.OrthographicCamera(-14, 14, 8, -8, .1, 160);
  const rig = new T.Group();
  scene.add(rig);
  const ambient = new T.AmbientLight(0xdbe4f6, 1.16);
  const key = new T.DirectionalLight(0xfff5e6, 2.7);
  key.position.set(-10, 19, 9);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, {left:-23, right:23, top:19, bottom:-19, near:1, far:65});
  key.shadow.camera.updateProjectionMatrix();
  key.shadow.normalBias = .035;
  key.shadow.bias = -.00035;
  key.shadow.radius = 3;
  const fill = new T.DirectionalLight(0xc8d6ef, .73);
  fill.position.set(6, 7, -11);
  scene.add(ambient, key, key.target, fill);

  const floor = new T.Mesh(new T.PlaneGeometry(240,240),
    new T.MeshStandardMaterial({color:"#303236", roughness:1, metalness:0}));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);
  const grid = new T.GridHelper(112, 80, 0x989ba0, 0x989ba0);
  grid.position.y = .012;
  grid.material.transparent = true;
  grid.material.opacity = compactReview ? .063 : .082;
  grid.material.depthWrite = false;
  scene.add(grid);

  const unit = {w:1.54, h:1.30, d:1.49};
  const corners = new T.RoundedBoxGeometry(unit.w, unit.h, unit.d, 3, .18);
  const markSize = 1.05, markPlane = new T.PlaneGeometry(markSize,markSize);
  const markings = new Map();
  function markingFor(glyph) {
    const key = Object.hasOwn(reviewGlyphs,glyph) ? glyph : "layer";
    if (markings.has(key)) return markings.get(key);
    const tile = document.createElement("canvas"); tile.width=tile.height=96;
    const ctx = tile.getContext("2d"), path = new Path2D(reviewGlyphs[key]);
    ctx.scale(4,4); ctx.lineJoin=ctx.lineCap="round"; ctx.lineWidth=2.0;
    ctx.strokeStyle="rgba(41,48,66,.72)"; ctx.stroke(path);
    ctx.translate(0,-.38); ctx.lineWidth=1.24; ctx.strokeStyle="rgba(246,248,255,.92)"; ctx.stroke(path);
    const texture = new T.CanvasTexture(tile); texture.colorSpace=T.SRGBColorSpace;
    const material = new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false});
    const mark={tile,texture,material}; markings.set(key,mark); return mark;
  }
  const shadowPlane = new T.PlaneGeometry(3.15, 2.8);
  const shadowTile = document.createElement("canvas");
  shadowTile.width = shadowTile.height = 96;
  const shadowPen = shadowTile.getContext("2d");
  const shadowFalloff = shadowPen.createRadialGradient(48,48,4,48,48,46);
  shadowFalloff.addColorStop(0,"rgba(0,0,0,.66)");
  shadowFalloff.addColorStop(.52,"rgba(0,0,0,.26)");
  shadowFalloff.addColorStop(1,"rgba(0,0,0,0)");
  shadowPen.fillStyle = shadowFalloff;
  shadowPen.fillRect(0,0,96,96);
  const shadowTexture = new T.CanvasTexture(shadowTile);
  const contactMaterial = new T.MeshBasicMaterial({map:shadowTexture, transparent:true, depthWrite:false, opacity:.82});
  const baseColour = new T.Color("#8a8d93"), selectedColour = new T.Color(compactReview ? "#ABB9C7" : "#819ff0");
  const closeColour = new T.Color("#a2a6ae"), hoverColour = new T.Color("#c5d1e4");
  const edgeColour = new T.Color("#b8bec7"), accentColour = new T.Color(accent);
  const black = new T.Color(0x000000);

  const style = document.createElement("style");
  style.textContent = [
    ".review-space{display:block;position:relative;overflow:hidden;isolation:isolate;background:#292c30;touch-action:pan-y;cursor:grab;outline-offset:-3px}",
    ".review-space[hidden]{display:none!important}.review-space[data-dragging]{cursor:grabbing}",
    ".sp-wire-hit{pointer-events:stroke;stroke:transparent;stroke-width:14;fill:none;cursor:pointer}.sp-wire-hit:hover{stroke:rgba(175,196,245,.09)}",
    "@media(pointer:coarse){.sp-wire-hit{stroke-width:22}}.review-space[data-dragging] .sp-wire-hit{cursor:grabbing;stroke:transparent}",
    ".review-space canvas,.review-space .sp-targets{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}",
    ".review-space .sp-targets{z-index:2}.review-space .sp-hit{box-sizing:border-box;position:absolute;min-width:0;min-height:0;max-width:none;border:0!important;margin:0;padding:0;background:transparent!important;box-shadow:none!important;outline:0!important;transform:none;opacity:0;pointer-events:auto;cursor:pointer;touch-action:pan-y}",
    ".review-space .sp-hit{overflow:visible}.sp-label-hit{position:absolute;display:block;pointer-events:auto}.sp-label-hit[hidden]{display:none}",
    ".review-space:focus-visible{outline:2px solid #a7baff}.review-space[hidden] .sp-hit{pointer-events:none}",
    ".sp-key{position:absolute;z-index:3;top:15px;left:17px;display:flex;align-items:center;gap:12px;pointer-events:none;color:#dae0e9;font:12px/1.5 'Microsoft YaHei',system-ui,sans-serif}",
    ".sp-key span{display:inline-flex;align-items:center;gap:5px}.sp-key i{width:18px;border-top:1.5px solid #c0c5cf}.sp-key .sp-alt{border-top-style:dashed}.sp-key .sp-active{width:7px;height:7px;border:0;border-radius:50%;background:#9bb6ff}",
    ".sp-help{position:absolute;right:16px;bottom:12px;color:#c1c7cf;font:12px/1.5 'Microsoft YaHei',system-ui,sans-serif;pointer-events:none}",
    "@container(max-width:610px){.sp-key{top:8px;left:10px;gap:9px;font-size:11px}.sp-help{display:none}}"
  ].join("\n");
  host.classList.add("review-space");
  host.tabIndex = 0;
  host.setAttribute("role","group");
  const projection = document.createElement("canvas");
  projection.setAttribute("aria-hidden","true");
  const targets = document.createElement("div");
  targets.className = "sp-targets";
  const overlay = reviewSvg("svg",{"aria-hidden":true,focusable:false,class:"sp-overlay"});
  Object.assign(overlay.style,{position:"absolute",inset:"0",width:"100%",height:"100%",zIndex:"1",pointerEvents:"none",overflow:"hidden"});
  const groundRing = reviewSvg("path",{"fill":"none","stroke":"#a2b9ff","stroke-width":1.45,"stroke-linecap":"round",opacity:.84});
  const traceOverlay = reviewSvg("g",{class:"sp-trace",fill:"none","stroke-linejoin":"round","stroke-linecap":"round"});
  const mask = reviewSvg("mask",{id:"sp-wire-mask",maskUnits:"userSpaceOnUse",maskContentUnits:"userSpaceOnUse",x:0,y:0,width:"100%",height:"100%"});
  const cutouts = reviewSvg("g",{fill:"black"}), defs=reviewSvg("defs",{});
  mask.append(reviewSvg("rect",{width:"100%",height:"100%",fill:"white"}),cutouts); defs.append(mask);
  const routeGlow = reviewSvg("path",{stroke:"#9ab6ff","stroke-width":6,opacity:.12});
  const routeInk = reviewSvg("path",{class:"sp-trace-line",stroke:"#bdceff","stroke-width":2,pathLength:1});
  const routeHead = reviewSvg("path",{class:"sp-trace-arrow",d:"M-6 -4 0 0 -6 4",stroke:"#e1eaff","stroke-width":2.6});
  traceOverlay.setAttribute("mask","url(#sp-wire-mask)");
  const wireHits=reviewSvg("g",{});
  traceOverlay.append(routeGlow,routeInk,routeHead); overlay.append(defs,groundRing,wireHits,traceOverlay);
  const compass = reviewSvg("g",{class:"sp-axes","font-family":"Microsoft YaHei, sans-serif","font-size":11});
  const axes = [[1,0,"层内"],[0,1,"层深"]].map(([x,z,label])=>{
    const ray=reviewSvg("path",{stroke:"#939eae","stroke-width":1.4,fill:"none"});
    const caption=reviewSvg("text",{fill:"#c0c8d4","dominant-baseline":"middle"});
    caption.textContent=label; compass.append(ray,caption); return {x,z,ray,caption};
  });
  compass.append(reviewSvg("circle",{cx:0,cy:0,r:2.6,fill:"#c9d3eb"})); overlay.append(compass);
  const legend = document.createElement("div");
  legend.className = "sp-key";
  for (const [index, text] of options.legend.entries()) {
    const keyLabel = document.createElement("span"), swatch = document.createElement("i");
    swatch.className = ["sp-active", "", "sp-alt"][index];
    keyLabel.append(swatch, text);
    legend.append(keyLabel);
  }
  const help = document.createElement("span");
  help.className = "sp-help";
  if (compactReview) help.hidden = true;
  help.textContent = "拖动旋转 · 方向键微调";
  host.setAttribute("aria-description", "拖动或用方向键旋转，Tab 选择节点，回车查看详情，Home 复位。");
  host.append(style, projection, overlay, targets, legend, help);
  const pen = projection.getContext("2d");
  let renderer, gpu, attempted = false, active = false, inView = true, frame = 0;
  let width = 0, height = 0, ratio = 1, scale = 1, lastTime = 0;
  let graph = {nodes:[], edges:[]}, selected = "", hovered = "", keyed = "";
  let focusLayer = "", traceId = "", traceStart = null;
  let previewObjects = new Set();
  const quietColour = new T.Color("#5f646e");
  const homeYaw = .21, homePitch = .64;
  let yaw = homeYaw, pitch = homePitch, zoom = 1, drag = null, suppressClick = false;
  let planView=false, cameraMove=null, orbitPose={yaw:homeYaw,pitch:homePitch};
  let token = "", wireProjectionKey = "", disposed = false;
  const nodes = new Map();
  const bands = new Map();
  const bandGeometry = new T.PlaneGeometry(1, 1);
  let edges = [];

  function startRenderer() {
    if (attempted) return;
    attempted = true;
    gpu = document.createElement("canvas");
    gpu.setAttribute("aria-hidden","true");
    try {
      const context = gpu.getContext("webgl2",{alpha:false, antialias:true, powerPreference:"low-power"});
      if (context) {
        renderer = new T.WebGLRenderer({canvas:gpu, context, antialias:true, alpha:false});
        renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
        renderer.setSize(host.clientWidth || 1, host.clientHeight || 1, false);
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = T.PCFShadowMap;
        host.insertBefore(gpu, targets);
      }
    } catch { renderer?.dispose(); renderer = null; }
    gpu.addEventListener("webglcontextlost", event => { event.preventDefault(); request(); }, {signal});
    gpu.addEventListener("webglcontextrestored", request, {signal});
  }

  function labelFor(node, compact, state) {
    const font = 'system-ui,"Microsoft YaHei","PingFang SC",sans-serif';
    const size = compact ? 12 : 15;
    const caption = compactReview ? node.access : [node.code, node.access || (!compact && node.group)].filter(Boolean).join("  /  ");
    const tile = document.createElement("canvas");
    const ctx = tile.getContext("2d");
    ctx.font = "600 "+size+"px "+font;
    const a = ctx.measureText(node.label).width;
    ctx.font = "10px "+font;
    const w = Math.ceil(Math.max(a,ctx.measureText(caption).width)) + 16;
    const h = caption ? (compact ? 31 : 38) : size+8;
    const density = 2.5;
    tile.width = Math.ceil(w*density);
    tile.height = Math.ceil(h*density);
    ctx.scale(density,density);
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    // A feathered underlay keeps crossing lines from cutting through Chinese glyphs.
    const backing = ctx.createLinearGradient(0, 0, w, 0);
    backing.addColorStop(0, "rgba(42,45,50,0)");
    backing.addColorStop(.13, "rgba(42,45,50,.88)");
    backing.addColorStop(.87, "rgba(42,45,50,.88)");
    backing.addColorStop(1, "rgba(42,45,50,0)");
    ctx.fillStyle = backing;
    ctx.beginPath(); ctx.roundRect(0, 1, w, h-2, 5); ctx.fill();
    ctx.shadowColor = "#131518"; ctx.shadowBlur = 5;
    ctx.font = "600 "+size+"px "+font;
    ctx.fillStyle = state === "selected" ? "#b9ceff" : "#f3f4f6";
    ctx.fillText(node.label, w/2, caption ? (compact ? 9 : 12) : h/2);
    ctx.shadowBlur = 3;
    ctx.font = (compact ? "9" : "10")+"px "+font;
    ctx.fillStyle = state === "selected" ? "#a6bdf4" : "#c4c8ce";
    if (caption) ctx.fillText(caption,w/2,compact ? 23 : 29);
    const texture = new T.CanvasTexture(tile);
    texture.colorSpace = T.SRGBColorSpace;
    texture.minFilter = T.LinearFilter;
    texture.generateMipmaps = false;
    return {tile,texture,w,h};
  }
  function makeNode(data) {
    const group = new T.Group();
    const material = new T.MeshStandardMaterial({color:baseColour, roughness:.81, metalness:.075});
    const solid = new T.Mesh(corners, material);
    solid.castShadow = solid.receiveShadow = true;
    solid.position.y = unit.h/2 + .045;
    const mark = markingFor(data.glyph), face = new T.Mesh(markPlane,mark.material);
    face.rotation.x = -Math.PI/2; face.position.y = unit.h/2+.006; solid.add(face);
    const rimMaterial = new T.MeshBasicMaterial({color:"#a8bdff",side:T.BackSide,transparent:true,opacity:0,depthWrite:false});
    const rim = new T.Mesh(corners,rimMaterial);
    rim.position.copy(solid.position);
    rim.scale.setScalar(1.036);
    const contact = new T.Mesh(shadowPlane,contactMaterial);
    contact.rotation.x = -Math.PI/2; contact.position.set(.11,.022,.02);
    const sprite = new T.Sprite(new T.SpriteMaterial({transparent:true, depthTest:false, depthWrite:false, fog:false}));
    sprite.renderOrder = 4;
    group.add(contact, solid, rim);
    rig.add(group, sprite);
    const hit = document.createElement("button");
    hit.type = "button"; hit.className = "node sp-hit";
    const labelHit = document.createElement("span");
    labelHit.className = "sp-label-hit"; labelHit.setAttribute("aria-hidden","true"); hit.append(labelHit);
    hit.dataset.spatialId = data.id;
    hit.toggleAttribute("data-preview",previewObjects.has(data.id));
    hit.setAttribute("aria-label",data.accessible || data.label);
    options.onNodeReady?.(hit,data.id);
    hit.addEventListener("pointerenter", e => { if(e.pointerType !== "touch" && !drag) { hovered=data.id; request(); } });
    hit.addEventListener("pointerleave", () => { if(hovered===data.id) { hovered=""; request(); } });
    hit.addEventListener("focus", () => { if(hit.matches(":focus-visible")) {keyed=data.id; request();} });
    hit.addEventListener("blur", () => { if(keyed===data.id) {keyed=""; request();} });
    hit.addEventListener("click", e => { if (!e.detail || !suppressClick) options.onPick(data.id, hit, e.detail === 0); });
    targets.append(hit);
    return {data, group, material, solid, rim, contact, sprite, hit, labelHit, mark, labels:new Map(), blend:0};
  }
  function makeBand(name) {
    const tile = document.createElement("canvas");
    tile.width=204; tile.height=50;
    const ctx=tile.getContext("2d");
    ctx.scale(2,2); ctx.font='600 13px "Microsoft YaHei","PingFang SC",sans-serif';
    ctx.textBaseline="middle"; ctx.textAlign="right"; ctx.fillStyle="#cad0d9";
    ctx.fillText(name,92,12.5);
    const texture=new T.CanvasTexture(tile);
    texture.colorSpace=T.SRGBColorSpace; texture.minFilter=T.LinearFilter; texture.generateMipmaps=false;
    const title=new T.Sprite(new T.SpriteMaterial({map:texture,transparent:true,depthWrite:false,depthTest:false,fog:false}));
    title.center.set(1,.5); title.renderOrder=3;
    const strip=new T.Mesh(bandGeometry,new T.MeshBasicMaterial({color:"#c0c5ce",transparent:true,opacity:.037,depthWrite:false}));
    strip.rotation.x=-Math.PI/2;
    scene.add(strip,title);
    return {name, tile, texture, title, strip};
  }
  function clearGraph() {
    for(const band of bands.values()) {
      scene.remove(band.strip, band.title);
      band.strip.material.dispose(); band.title.material.dispose(); band.texture.dispose();
    }
    bands.clear();
    for (const n of nodes.values()) {
      n.hit.remove();
      for (const l of n.labels.values()) l.texture.dispose();
      n.material.dispose(); n.rim.material.dispose(); n.sprite.material.dispose();
      rig.remove(n.group,n.sprite);
    }
    for (const e of edges) {
      e.hit.remove();
      for (const obj of [e.path,e.tip]) {
        rig.remove(obj); obj.geometry.dispose(); obj.material.dispose();
      }
    }
    nodes.clear(); edges=[];
  }
  function makeEdge(data, index) {
    const dashed = !!data.dashed;
    const material = dashed ? new T.LineDashedMaterial({dashSize:.18,gapSize:.13,transparent:true,depthWrite:false})
      : new T.MeshBasicMaterial({transparent:true,depthWrite:false});
    const path = dashed ? new T.Line(new T.BufferGeometry(),material) : new T.Mesh(new T.BufferGeometry(),material);
    const tip = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({transparent:true,side:T.DoubleSide,depthWrite:false}));
    rig.add(path,tip);
    const hit=reviewSvg("path",{class:"sp-wire-hit","data-wire":data.id});
    options.onEdgeReady?.(hit,data.id);
    wireHits.append(hit);
    return {data,index,path,tip,hit,dashed,points:[],arrow:[],screen:[],screenPath:""};
  }
  function rebuild() {
    clearGraph();
    graph.nodes.forEach(data => nodes.set(data.id,makeNode(data)));
    for(const name of new Set(graph.nodes.map(node=>node.group))) bands.set(name,makeBand(name));
    edges=graph.edges.filter(e=>nodes.has(e.from)&&nodes.has(e.to)).map(makeEdge);
    layout();
  }
  function relationCurve(edge, a, b) {
    const direction=new T.Vector3(b.x-a.x,0,b.z-a.z);
    const distance=direction.length();
    if (!distance) {
      // A version can reference an earlier row in the same object. Leave by
      // one face and come back to another so that both ports remain legible.
      const offset=(x,y,z)=>new T.Vector3(a.x+x,y,a.z+z);
      return new T.CubicBezierCurve3(offset(.78,.41,.30),offset(2.85,1.05,1.25),
        offset(2.55,1.05,-2.80),offset(.18,.41,-.82));
    }
    direction.normalize();
    const normal=new T.Vector3(-direction.z,0,direction.x);
    const bend=edge.data.dashed ? .58 : .23;
    const start=a.clone().addScaledVector(direction,.80); start.y=.41;
    const end=b.clone().addScaledVector(direction,-.84); end.y=.41;
    const delta=end.clone().sub(start);
    const c1=start.clone().addScaledVector(delta,.30).addScaledVector(normal,bend);
    const c2=start.clone().addScaledVector(delta,.70).addScaledVector(normal,bend);
    c1.y=c2.y=.20+Math.min(distance*.055,.6);
    // Route past intervening cubes instead of threading a long edge through them.
    for (const node of nodes.values()) {
      if(node.data.id===edge.data.from || node.data.id===edge.data.to) continue;
      const d=node.group.position.clone().sub(start);
      const along=d.dot(direction);
      if (along>0 && along<delta.length() && Math.abs(d.dot(normal))<1.1) {
        c1.addScaledVector(normal,1.30); c2.addScaledVector(normal,1.30); break;
      }
    }
    return new T.CubicBezierCurve3(start,c1,c2,end);
  }
  function layout() {
    wireProjectionKey="";
    const compact=width < 610;
    for (const n of nodes.values()) {
      const pos=compact && n.data.narrow ? n.data.narrow : n.data.position;
      n.group.position.set(pos[0],0,pos[1]);
    }
    const list=[...nodes.values()];
    if(list.length) {
      const xs=list.map(n=>n.group.position.x);
      const left=Math.min(...xs)-1.45, right=Math.max(...xs)+1.45;
      for(const band of bands.values()) {
        const z=list.find(n=>n.data.group===band.name).group.position.z;
        band.strip.position.set((left+right)/2,.016,z);
        band.strip.scale.set(right-left,compact?2.15:2.50,1);
        band.title.position.set(left-.18,.16,z);
        band.title.visible=!compact;
      }
    }
    for (const e of edges) {
      const a=nodes.get(e.data.from).group.position, b=nodes.get(e.data.to).group.position;
      const curve=relationCurve(e,a,b);
      e.points=curve.getPoints(32);
      e.path.geometry.dispose();
      e.path.geometry=e.dashed ? new T.BufferGeometry().setFromPoints(e.points) : new T.TubeGeometry(curve,32,.039,6,false);
      if(e.dashed) e.path.computeLineDistances();
      const v=curve.getTangent(.86).normalize(), point=curve.getPoint(.86);
      const across=new T.Vector3(-v.z,0,v.x).normalize().multiplyScalar(.17);
      const heel=point.clone().addScaledVector(v,-.39);
      e.arrow=[point, heel.clone().add(across), heel.clone().sub(across)];
      e.tip.geometry.dispose();
      e.tip.geometry=new T.BufferGeometry().setFromPoints(e.arrow);
    }
  }
  function graphKey(model) {
    return JSON.stringify([model.nodes.map(n=>[n.id,n.label,n.code,n.group,n.glyph,n.position,n.narrow]),
      model.edges.map(e=>[e.id,e.from,e.to,!!e.dashed])]);
  }
  function setGraph(model, selection) {
    selected=selection || "";
    const key=graphKey(model);
    const changed = key !== token;
    graph = model;
    if (changed) {
      token = key;
      rebuild();
    } else {
      // Updating a step changes its read/write labels. Keep the same focusable cubes.
      for (const data of model.nodes) {
        const node = nodes.get(data.id);
        if (node.data.access !== data.access) {
          for (const label of node.labels.values()) label.texture.dispose();
          node.labels.clear();
        }
        if (node.data.accessible !== data.accessible) node.hit.setAttribute("aria-label",data.accessible || data.label);
        node.data = data;
      }
    }
    // A filter may move the scene offscreen before the next frame. Its buttons
    // still need bounds so keyboard users can reach the new set of objects.
    if(active && (changed || !inView) && host.clientWidth && host.clientHeight) {
      resize();
      frameCamera();
      placeLabels(new Set(), 0);
    }
    request();
  }
  function project(v) {
    const p=v.clone().project(camera);
    return {x:(p.x+1)*width/2,y:(1-p.y)*height/2,z:p.z};
  }
  function setFocus(layer, edgeId, replay=false) {
    if (focusLayer===layer && traceId===edgeId && !replay) return;
    focusLayer=layer; traceId=edgeId;
    traceStart=edgeId && !reducedMotion.matches ? performance.now() : null;
    request();
  }
  function projectedPath(points,close=false) {
    return points.map((p,i)=>(i?"L":"M")+p.x.toFixed(2)+" "+p.y.toFixed(2)).join(" ")+(close?" Z":"");
  }
  function projectEdges() {
    const pose=[width,height,yaw,pitch,zoom].join("/");
    if(pose===wireProjectionKey) return;
    wireProjectionKey=pose;
    for(const edge of edges) {
      edge.screen=edge.points.map(project);
      edge.screenPath=projectedPath(edge.screen);
      edge.hit.setAttribute("d",edge.screenPath);
    }
  }
  function drawOverlays(edge,time) {
    compass.style.display=width<610 ? "none" : "";
    if(width>=610) {
      compass.setAttribute("transform","translate(49 "+(height-40)+")");
      const origin=project(new T.Vector3());
      for(const a of axes) {
        const tip=project(new T.Vector3(a.x,0,a.z));
        const dx=tip.x-origin.x,dy=tip.y-origin.y,len=Math.hypot(dx,dy)||1;
        const x=dx/len*21,y=dy/len*21;
        a.ray.setAttribute("d","M0 0 L"+x+" "+y);
        a.caption.setAttribute("x",x+(dx>=0?4:-4));a.caption.setAttribute("y",y+dy/len*4);
        a.caption.setAttribute("text-anchor",dx>=0?"start":"end");
      }
    }
    const item=nodes.get(selected);
    groundRing.style.display=item?"":"none";
    if(item) {
      const center=item.group.position, corners=[];
      // The four short corner marks sit on the floor and follow the same camera as the cube.
      for(const [dx,dz] of [[-1,-1],[1,-1],[1,1],[-1,1]]) {
        const p=(x,z)=>project(new T.Vector3(center.x+x,.06,center.z+z));
        corners.push(projectedPath([p(dx*.60,dz*1.05),p(dx*1.06,dz*1.05),p(dx*1.06,dz*.60)]));
      }
      groundRing.setAttribute("d",corners.join(" "));
    }
    traceOverlay.style.display=edge?"":"none";
    if(!edge) return false;
    if(!edge.screen.length) return false;
    routeGlow.setAttribute("d",edge.screenPath); routeInk.setAttribute("d",edge.screenPath);
    if(reducedMotion.matches) traceStart=null;
    const t=traceStart===null ? 1 : clamp((time-traceStart)/700,0,1);
    if(t===1) traceStart=null;
    // The directional stroke resolves to the model's solid or dashed relation.
    routeInk.setAttribute("stroke-dasharray", t<1 ? t+" 1" : edge.dashed ? ".025 .020" : "none");
    const length=routeInk.getTotalLength();
    const offset=length*(.05+t*.76);
    const head=routeInk.getPointAtLength(offset), prev=routeInk.getPointAtLength(Math.max(0,offset-2));
    const angle=Math.atan2(head.y-prev.y,head.x-prev.x)*180/Math.PI;
    routeHead.setAttribute("transform","translate("+head.x+" "+head.y+") rotate("+angle+")");
    const boxes=[];
    for(const n of nodes.values()) {
      const v=n.visual;
      if(v.show) boxes.push(v.place);
      boxes.push({x:v.c.x-scale*.70,y:v.c.y-scale*.65,w:scale*1.40,h:scale*1.30});
    }
    while(cutouts.children.length<boxes.length) cutouts.append(reviewSvg("rect",{rx:3}));
    while(cutouts.children.length>boxes.length) cutouts.lastChild.remove();
    boxes.forEach((b,i)=>{
      const rect=cutouts.children[i];
      rect.setAttribute("x",b.x);rect.setAttribute("y",b.y);rect.setAttribute("width",b.w);rect.setAttribute("height",b.h);
    });
    return t<1;
  }
  function resize() {
    const w=host.clientWidth,h=host.clientHeight;
    if (!w || !h || (w===width && h===height)) return;
    width=w; height=h; ratio=Math.min(devicePixelRatio||1,2);
    projection.width=Math.round(w*ratio); projection.height=Math.round(h*ratio);
    renderer?.setSize(w,h,false);
    layout();
  }
  function frameCamera() {
    const bounds=[...nodes.values()].map(n=>n.group.position);
    if(!bounds.length) return;
    if(width>=610) for(const band of bands.values()) {
      const margin=band.title.position.clone();
      margin.x-=2.45;
      bounds.push(margin);
    }
    const xs=bounds.map(p=>p.x), zs=bounds.map(p=>p.z);
    const center=new T.Vector3((Math.min(...xs)+Math.max(...xs))/2,.60,(Math.min(...zs)+Math.max(...zs))/2);
    const radius=48, horizontal=radius*Math.cos(pitch);
    camera.position.set(center.x+Math.sin(yaw)*horizontal,center.y+radius*Math.sin(pitch),center.z+Math.cos(yaw)*horizontal);
    camera.lookAt(center); camera.updateMatrixWorld();
    let extentX=1,extentY=1;
    for(const point of bounds) {
      const p=point.clone().setY(.62).applyMatrix4(camera.matrixWorldInverse);
      extentX=Math.max(extentX,Math.abs(p.x)+1.18);
      extentY=Math.max(extentY,Math.abs(p.y)+1.20);
    }
    const compact=width<610;
    scale=clamp(Math.min((width-(compact?35:96))/(2*extentX),(height-(compact?70:96))/(2*extentY)),4,56)*zoom;
    camera.left=-width/(2*scale); camera.right=-camera.left;
    camera.top=height/(2*scale); camera.bottom=-camera.top;
    camera.updateProjectionMatrix();
  }
  function placeLabels(neighbours, dt) {
    projectEdges();
    const boxes=[], compact=width<610;
    if(!compact) boxes.push({x:9,y:height-70,w:100,h:63});
    for(const band of bands.values()) {
      const pos=project(band.title.position);
      band.title.scale.set(102/scale,25/scale,1);
      band.labelBox={x:pos.x-102,y:pos.y-12.5,w:102,h:25};
      if(band.title.visible) boxes.push(band.labelBox);
      const current=(focusLayer || nodes.get(selected)?.data.group)===band.name;
      band.strip.material.color.set(current?"#a0b8f5":"#c0c5ce");
      band.strip.material.opacity=current ? (focusLayer ? .14 : .075) : .037;
      band.title.material.opacity=focusLayer && !current ? .52 : 1;
    }
    for (const item of [legend,help]) {
      if (item.offsetWidth) boxes.push({x:item.offsetLeft-4, y:item.offsetTop-3, w:item.offsetWidth+8, h:item.offsetHeight+6});
    }
    const wires = edges.flatMap(edge => edge.screen.filter((_,i) => i%3 === 0));
    let moving=false;
    const forms=[...nodes.values()].map(n=>{
      const hot=n.data.id===(keyed||hovered) || previewObjects.has(n.data.id), chosen=n.data.id===selected;
      const target=hot ? 1 : 0;
      n.blend=reducedMotion.matches ? target : n.blend + (target-n.blend)*(1-Math.exp(-dt/140));
      if(Math.abs(target-n.blend)<.004) n.blend=target; else moving=true;
      const factor=1+(reducedMotion.matches ? 0 : .087*n.blend);
      n.solid.scale.setScalar(factor); n.rim.scale.setScalar(factor*1.042);
      n.rim.material.opacity=chosen ? .45 : .58*n.blend;
      n.rim.visible=n.rim.material.opacity>.012;
      const close=neighbours.has(n.data.id);
      const quiet = traceId ? !close : focusLayer && n.data.group !== focusLayer;
      n.material.color.copy(chosen ? selectedColour : close ? closeColour : baseColour).lerp(hoverColour, n.blend * (chosen ? .15 : .44));
      if(quiet && !hot && !chosen) n.material.color.lerp(quietColour,.77);
      n.material.emissive.copy(black).lerp(accentColour, chosen ? .075 : n.blend * .028);
      const p=n.group.position.clone().setY(unit.h/2+.045);
      const c=project(p);
      // Keep labels and targets in place as the solid grows underneath the pointer.
      const silhouette={x:c.x-scale*.96,y:c.y-scale*1.04,w:scale*1.92,h:scale*2.00};
      n.visual={p,c,silhouette,chosen,hot,close,quiet,factor};
      return n;
    });
    const intersects=(a,b)=>a.x < b.x+b.w+2 && b.x < a.x+a.w+2 && a.y < b.y+b.h+2 && b.y < a.y+a.h+2;
    // A label can move above or alongside its own cube. Other cubes remain unobstructed.
    const labelPriority = n => n.visual.chosen ? 3 : traceId && n.visual.close ? 2 : 1;
    for(const n of forms.slice().sort((a,b)=>labelPriority(b)-labelPriority(a))) {
      const v=n.visual;
      const endpoint = Boolean(traceId && v.close);
      const accentLabel = v.chosen || v.hot || endpoint;
      const key=(compact?"small":"large")+(accentLabel?"-accent":"");
      if(!n.labels.has(key)) n.labels.set(key,labelFor(n.data,compact,accentLabel?"selected":"normal"));
      const label=n.labels.get(key), hw=label.w/2;
      const candidates=[
        [v.c.x-hw,v.silhouette.y+v.silhouette.h-2], [v.c.x-hw,v.silhouette.y-label.h-2],
        [v.silhouette.x+v.silhouette.w+2,v.c.y-label.h/2],[v.silhouette.x-label.w-2,v.c.y-label.h/2],
        [v.c.x-hw,v.silhouette.y+v.silhouette.h+9]
      ];
      const positions=candidates.map(([x,y])=>({x:clamp(x,3,Math.max(3,width-label.w-3)),y:clamp(y,3,Math.max(3,height-label.h-3)),w:label.w,h:label.h}));
      const cost = rect => {
        const labels = boxes.filter(other => intersects(other,rect)).length;
        const cubes = forms.filter(other => other!==n && intersects(other.visual.silhouette,rect)).length;
        const crossings = wires.filter(p => p.x>rect.x && p.x<rect.x+rect.w && p.y>rect.y && p.y<rect.y+rect.h).length;
        return labels*40 + cubes*8 + Math.min(crossings,7)*.6;
      };
      let place=positions[0],score=cost(place);
      for(const rect of positions.slice(1)){if(!score) break;const next=cost(rect);if(next<score){place=rect;score=next;}}
      // On a narrow or zoomed-out graph, reveal colliding labels when focused or selected.
      const baseVisible=score<8 || v.chosen || endpoint || (!compact && score<40);
      const show=baseVisible || v.hot;
      n.sprite.visible=show;
      n.sprite.material.opacity=v.quiet && !v.hot && !v.chosen ? .64 : 1;
      if(baseVisible) boxes.push(place);
      const labelPos=new T.Vector3((place.x+hw)/width*2-1,1-(place.y+label.h/2)/height*2,v.c.z).unproject(camera);
      n.sprite.position.copy(labelPos);
      n.sprite.scale.set(label.w/scale,label.h/scale,1);
      if(n.sprite.material.map!==label.texture) {n.sprite.material.map=label.texture;n.sprite.material.needsUpdate=true;}
      Object.assign(v,{label,place,show});
      const r=v.silhouette;
      Object.assign(n.hit.style,{left:r.x+"px",top:r.y+"px",width:r.w+"px",height:r.h+"px",zIndex:String(v.chosen||v.hot?3:1)});
      Object.assign(n.labelHit.style,{left:(place.x-r.x)+"px",top:(place.y-r.y)+"px",width:place.w+"px",height:place.h+"px"});
      n.labelHit.hidden=!show;
      n.hit.setAttribute("aria-pressed",String(v.chosen));
      n.hit.dataset.labelVisible=String(show);
    }
    return moving;
  }

  // An orthographic camera gives identical view directions for every cube. Cache
  // the lit, rounded solid once per angle for browsers without a WebGL context.
  let paintAngle="", cubePaint;
  function softwareCubes() {
    const a=Math.round(yaw*34)/34, e=Math.round(pitch*34)/34, angle=a+"/"+e;
    if(angle===paintAngle) return cubePaint;
    paintAngle=angle;
    const size=112, extent=2.72, radius=.18;
    const base=[unit.w/2-radius,unit.h/2-radius,unit.d/2-radius];
    const colors=[[113,117,125],[144,149,158],[112,150,236],[165,180,206]];
    const tiles=colors.map(()=>{const c=document.createElement("canvas");c.width=c.height=size;return c;});
    const pixels=tiles.map(c=>c.getContext("2d").createImageData(size,size));
    const ca=Math.cos(a),sa=Math.sin(a),ce=Math.cos(e),se=Math.sin(e),vx=sa*ce,vy=se,vz=ca*ce;
    for(let j=0;j<size;j++) for(let i=0;i<size;i++) {
      const u=((i+.5)/size-.5)*extent,v=(.5-(j+.5)/size)*extent;
      const ox=u*ca-v*sa*se+vx*2.4,oy=v*ce+vy*2.4,oz=-u*sa-v*ca*se+vz*2.4;
      let t=0;
      for(let k=0;k<24 && t<4.6;k++) {
        const x=ox-vx*t,y=oy-vy*t,z=oz-vz*t;
        const ax=Math.abs(x)-base[0],ay=Math.abs(y)-base[1],az=Math.abs(z)-base[2];
        const nx=Math.max(ax,0),ny=Math.max(ay,0),nz=Math.max(az,0);
        const len=Math.hypot(nx,ny,nz),dist=len+Math.min(Math.max(ax,ay,az),0)-radius;
        if(dist>.0018){t+=dist;continue;}
        const xx=Math.sign(x)*nx/(len||1),yy=Math.sign(y)*ny/(len||1),zz=Math.sign(z)*nz/(len||1);
        const diff=Math.max(0,-.43*xx+.80*yy+.41*zz), back=Math.max(0,.41*xx+.52*yy-.74*zz);
        const shade=.65+.52*diff+.19*back+.06*yy;
        const glint=Math.pow(Math.max(0,(vx-.43)*xx+(vy+.80)*yy+(vz+.41)*zz)/1.85,10)*18;
        const offset=(j*size+i)*4;
        for(let c=0;c<colors.length;c++) {
          const buf=pixels[c].data;
          for(let ch=0;ch<3;ch++) buf[offset+ch]=colors[c][ch]*shade+glint;
          buf[offset+3]=255;
        }
        break;
      }
    }
    tiles.forEach((c,i)=>c.getContext("2d").putImageData(pixels[i],0,0));
    cubePaint=tiles;
    return tiles;
  }
  function paintSoftware() {
    if(!pen) return;
    pen.setTransform(ratio,0,0,ratio,0,0);
    const haze=pen.createLinearGradient(0,0,width*.22,height);
    haze.addColorStop(0,"#292b2e"); haze.addColorStop(.46,"#35383d"); haze.addColorStop(1,"#303237");
    pen.fillStyle=haze;pen.fillRect(0,0,width,height);
    function trace(points,close=false) {
      pen.beginPath();points.forEach((p,i)=>i?pen.lineTo(p.x,p.y):pen.moveTo(p.x,p.y));
      if(close) pen.closePath();
    }
    pen.lineWidth=.8;
    for(let i=-50;i<=50;i++) {
      const a=i*1.4;
      pen.strokeStyle=i%5===0?"rgba(177,180,186,.085)":"rgba(177,180,186,.045)";
      for(const line of [[a,-72,a,72],[-72,a,72,a]]) {
        trace([project(new T.Vector3(line[0],0,line[1])),project(new T.Vector3(line[2],0,line[3]))]);pen.stroke();
      }
    }
    for(const band of bands.values()) {
      const {position:p,scale:s}=band.strip;
      const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,z])=>project(new T.Vector3(p.x+x*s.x/2,p.y,p.z+z*s.y/2)));
      const picked=(focusLayer || nodes.get(selected)?.data.group)===band.name;
      pen.fillStyle=picked ? (focusLayer ? "rgba(159,184,245,.14)" : "rgba(159,184,245,.075)") : "rgba(192,197,206,.037)";
      trace(corners,true);pen.fill();
      if(band.title.visible) {const r=band.labelBox;pen.globalAlpha=band.title.material.opacity;pen.drawImage(band.tile,r.x,r.y,r.w,r.h);pen.globalAlpha=1;}
    }
    const forms=[...nodes.values()].sort((a,b)=>b.visual.c.z-a.visual.c.z);
    for(const n of forms) {
      const c=project(n.group.position);
      pen.save();pen.translate(c.x+scale*.35,c.y+scale*.06);pen.rotate(-.23);
      pen.scale(scale*1.44,scale*.60);
      const shade=pen.createRadialGradient(0,0,.05,0,0,1);
      shade.addColorStop(0,"rgba(5,7,9,.62)");shade.addColorStop(.6,"rgba(5,7,9,.26)");shade.addColorStop(1,"rgba(5,7,9,0)");
      pen.fillStyle=shade;pen.fillRect(-1,-1,2,2);pen.restore();
    }
    for(const e of edges) {
      if(!e.points.length) continue;
      const colour=e.highlight ? "#a1baff":"#cad0d6";
      pen.strokeStyle=pen.fillStyle=colour;pen.globalAlpha=e.opacity;
      pen.lineWidth=e.highlight?2:1.2;
      if(e.dashed) pen.setLineDash([4,4]);
      trace(e.screen);pen.stroke();pen.setLineDash([]);
      trace(e.arrow.map(project),true);pen.fill();
    }
    pen.globalAlpha=1;
    const tiles=softwareCubes();
    for(const n of forms) {
      const v=n.visual,c=v.c,side=scale*2.72*v.factor;
      const x=c.x-side/2,y=c.y-side/2;
      const depthFog=clamp((c.z+.47)*.7,0,.26);
      pen.save();pen.globalAlpha=(1-depthFog)*(v.quiet && !v.chosen && !v.hot ? .57 : 1);
      if(v.chosen||n.blend>.02){pen.shadowColor=v.chosen?"#758fc99c":"#c4d6f599";pen.shadowBlur=(v.chosen?3:7*n.blend)*ratio;}
      pen.drawImage(tiles[v.chosen?2:v.close?1:0],x,y,side,side);
      if(n.blend>.01&&!v.chosen) {pen.globalAlpha=n.blend*.58;pen.drawImage(tiles[3],x,y,side,side);}
      pen.restore();
      // Map the layer glyph onto the upper face with the same orthographic projection.
      const half=markSize*v.factor/2, topY=unit.h/2+.045+(unit.h/2+.006)*v.factor;
      const top=(dx,dz)=>project(new T.Vector3(n.group.position.x+dx,topY,n.group.position.z+dz));
      const tl=top(-half,-half), tr=top(half,-half), bl=top(-half,half);
      pen.save();pen.globalAlpha=v.quiet && !v.chosen && !v.hot ? .53 : .90;
      pen.transform(tr.x-tl.x,tr.y-tl.y,bl.x-tl.x,bl.y-tl.y,tl.x,tl.y);
      pen.drawImage(n.mark.tile,0,0,1,1);pen.restore();
    }
    for(const n of forms) if(n.visual.show) {
      const {label,place}=n.visual;pen.globalAlpha=n.sprite.material.opacity;
      pen.drawImage(label.tile,place.x,place.y,place.w,place.h);
    }
    pen.globalAlpha=1;
  }
  function draw(time) {
    frame=0;
    if(!active || !inView || disposed) return;
    startRenderer(); resize();
    if(!width||!height) return;
    const dt=clamp(time-lastTime,12,80); lastTime=time;
    if(cameraMove) {
      const t=reducedMotion.matches ? 1 : clamp((time-cameraMove.start)/700,0,1);
      const progress=t*t*(3-2*t);
      yaw=cameraMove.fromYaw+(cameraMove.toYaw-cameraMove.fromYaw)*progress;
      pitch=cameraMove.fromPitch+(cameraMove.toPitch-cameraMove.fromPitch)*progress;
      if(t===1) cameraMove=null;
    }
    frameCamera();
    const focus=selected||keyed||hovered, neighbours=new Set();
    const fromStep=compactReview && Boolean(nodes.get(focus)?.data.access);
    const traced=traceId ? edges.find(e=>e.data.id===traceId) : null;
    for(const e of edges) {
      const inLayer=focusLayer && (nodes.get(e.data.from).data.group===focusLayer || nodes.get(e.data.to).data.group===focusLayer);
      const connected = !!focus && (e.data.from===focus || e.data.to===focus);
      const inStep = !fromStep || Boolean(nodes.get(e.data.from).data.access && nodes.get(e.data.to).data.access);
      e.highlight=traced ? e===traced : focusLayer ? !!inLayer : connected && inStep;
      if(e.highlight){neighbours.add(e.data.from);neighbours.add(e.data.to);}
      e.opacity=e.highlight ? .96 : compactReview ? (traced || focusLayer ? .13 : focus ? .23 : .34) :
        traced || focusLayer ? .19 : focus ? .49 : .62;
      for(const part of [e.path,e.tip]) {
        part.material.color.copy(e.highlight?accentColour:edgeColour);
        part.material.opacity=e.opacity;
      }
    }
    const moving=placeLabels(neighbours,dt);
    const useGpu=renderer && !renderer.getContext().isContextLost();
    host.dataset.renderer=useGpu?"webgl":"canvas";
    if(gpu) gpu.hidden=!useGpu;
    projection.hidden=!!useGpu;
    if(useGpu) renderer.render(scene,camera); else paintSoftware();
    const tracing=drawOverlays(traced,time);
    options.onLayout?.();
    if(moving || tracing || cameraMove) request();
  }
  function request(){if(active&&inView&&!frame&&!disposed) frame=requestAnimationFrame(draw);}
  function setPlan(value) {
    if(planView===value) return;
    if(value && !cameraMove) orbitPose={yaw,pitch};
    const target=value ? {yaw:0,pitch:1.46} : orbitPose;
    planView=value; options.onPlanChange?.(value);
    cameraMove={fromYaw:yaw,fromPitch:pitch,toYaw:target.yaw,toPitch:target.pitch,start:performance.now()};
    request();
  }
  function releaseCamera() {
    cameraMove=null;
    if(planView) {planView=false; options.onPlanChange?.(false);}
  }
  function orbit(dx,dy){releaseCamera();yaw=clamp(yaw+dx,-1.14,1.14);pitch=clamp(pitch+dy,.32,1.49);request();}
  function keyOrbit(key) {
    const delta={ArrowLeft:[-.12,0],ArrowRight:[.12,0],ArrowUp:[0,.09],ArrowDown:[0,-.09]}[key];
    if(!delta) return false;
    orbit(...delta);return true;
  }
  function setZoom(value){zoom=clamp(value,.72,1.82);options.onZoom?.(zoom);request();}
  function reset(){releaseCamera();yaw=homeYaw;pitch=homePitch;setZoom(1);}
  host.addEventListener("keydown",event=>{
    if(event.target!==host) return;
    if(keyOrbit(event.key)){event.preventDefault();return;}
    if(["+","=","-","Home"].includes(event.key)){
      event.preventDefault();if(event.key==="Home") reset();else setZoom(zoom*(event.key==="-"?.86:1.16));
    }
  },{signal});
  host.addEventListener("pointerdown",event=>{
    if(!event.isPrimary||event.button!==0) return;
    suppressClick=false;
    drag={id:event.pointerId,x:event.clientX,y:event.clientY,originX:event.clientX,originY:event.clientY,moved:false};
  },{signal});
  host.addEventListener("pointermove",event=>{
    if(drag?.id!==event.pointerId) return;
    if(!drag.moved && Math.hypot(event.clientX-drag.originX,event.clientY-drag.originY)<5) return;
    if(!drag.moved){drag.moved=true;host.setPointerCapture(event.pointerId);host.dataset.dragging="";hovered="";}
    orbit(-(event.clientX-drag.x)*.006,(event.clientY-drag.y)*.006);
    drag.x=event.clientX;drag.y=event.clientY;
  },{signal});
  function release(event) {
    if(drag?.id!==event.pointerId) return;
    suppressClick=drag.moved;drag=null;delete host.dataset.dragging;
  }
  for(const name of ["pointerup","pointercancel","lostpointercapture"]) window.addEventListener(name,release,{signal});
  wireHits.addEventListener("click",event=>{
    const hit=event.target.closest("[data-wire]");
    if(hit && !suppressClick) options.onPickRelation(hit.dataset.wire);
  },{signal});
  host.addEventListener("click",event=>{
    if(!suppressClick && !event.target.closest("button,[data-wire]")) options.onBackground?.();
  },{signal});
  host.addEventListener("dblclick",e=>{if(!e.target.closest("button,[data-wire]")) reset();},{signal});
  host.addEventListener("wheel",e=>{if(!e.ctrlKey) return;e.preventDefault();setZoom(zoom*Math.exp(-e.deltaY*.007));},{signal,passive:false});
  reducedMotion.addEventListener("change",request,{signal});
  const observer=new ResizeObserver(request);observer.observe(host);
  const visibility=new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;request();});
  visibility.observe(host);
  signal.addEventListener("abort",()=>{
    disposed=true;cancelAnimationFrame(frame);observer.disconnect();visibility.disconnect();clearGraph();
    corners.dispose(); bandGeometry.dispose(); shadowPlane.dispose(); shadowTexture.dispose();contactMaterial.dispose();
    markPlane.dispose();
    for(const {texture,material} of markings.values()) {texture.dispose();material.dispose();}
    grid.dispose();floor.geometry.dispose();floor.material.dispose();key.shadow.dispose();
    renderer?.dispose();renderer?.forceContextLoss();
  },{once:true});
  return {setGraph,setFocus,setPlan,reset,setZoom,keyOrbit,anchor:id=>nodes.get(id)?.hit, get zoom(){return zoom;},
    bounds:id=>nodes.get(id)?.visual?.silhouette,
    setPreview(names){
      previewObjects=new Set(names);
      for (const n of nodes.values()) n.hit.toggleAttribute("data-preview",previewObjects.has(n.data.id));
      request();
    },
    setActive(value){active=value;host.hidden=!value;if(value)request();else{hovered=keyed="";cancelAnimationFrame(frame);frame=0;}}
  };
}

