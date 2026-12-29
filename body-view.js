import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
const V = T.Vector3,
  clamp = T.MathUtils.clamp;
const shell = 0xf6fbff,
  blue = 0x1679ed,
  orange = 0xff7812,
  gold = 0xffb20c,
  steel = 0x8daac5,
  dark = 0x193149,
  black = 0x071728,
  cyan = 0x31f7ee;
const up = new V(0, 1, 0);
export function mountViewer(host, page, actions) {
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!gl) return;
  const renderer = new T.WebGLRenderer({
    canvas,
    context: gl,
    antialias: true,
    alpha: true,
  });
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-300, 300, 200, -200, 1, 2400);
  const lab = page === 2;
  const shapes = new Map(),
    clickable = [],
    eyes = [];
  function group(parent, x = 0, y = 0, z = 0, id) {
    const g = new T.Group();
    g.position.set(x, y, z);
    parent.add(g);
    g.userData.id = id ?? parent.userData.id;
    return g;
  }
  function mesh(parent, color, shape, x, y, z) {
    const mat = new T.MeshStandardMaterial({
      color,
      metalness: color === steel ? 0.65 : 0.13,
      roughness: 0.42,
    });
    if (color === cyan) mat.emissive.setHex(0x14bbc0);
    const m = new T.Mesh(shape, mat);
    m.position.set(x, y, z);
    parent.add(m);
    m.userData.id = parent.userData.id;
    if (m.userData.id != null) clickable.push(m);
    return m;
  }
  function cached(key, create) {
    if (!shapes.has(key)) shapes.set(key, create());
    return shapes.get(key);
  }
  function box(g, c, x, y, z, w, h, d, r = 2) {
    return mesh(
      g,
      c,
      cached("b" + [w, h, d, r], () => new RoundedBoxGeometry(w, h, d, 2, r)),
      x,
      y,
      z,
    );
  }
  function drum(g, c, x, y, z, r, h, axis = "y") {
    const m = mesh(
      g,
      c,
      cached("d" + [r, h], () => new T.CylinderGeometry(r, r, h, 32)),
      x,
      y,
      z,
    );
    if (axis === "x") m.rotation.z = Math.PI / 2;
    if (axis === "z") m.rotation.x = Math.PI / 2;
    return m;
  }
  const hemi = new T.HemisphereLight(0xe9f6ff, 0xe2edff, 1.52);
  scene.add(hemi);
  for (const [x, y, z, c, k] of [
    [-4, 7, 4, 0xfff0db, 2.06],
    [2, 5, -5, 0xb0e5ff, 2.25],
    [6, 1, 3, 0xc0dcff, 0.57],
  ]) {
    const l = new T.DirectionalLight(c, k);
    l.position.set(x, y, z);
    scene.add(l);
  }
  const root = group(scene);
  const body = group(root, 0, 0, 0, 3);
  const head = group(body, 0, 186, 0, 0);
  box(body, dark, 0, 117, 0, 129, 23, 71, 9);
  box(body, shell, 0, 149, 0, 136, 69, 80, 16);
  box(body, steel, 0, 150, 39, 81, 38, 6, 3);
  box(body, black, 0, 150, 43, 70, 30, 5, 3);
  for (let k = 0; k < 5; k++)
    box(
      body,
      k === 0 ? gold : cyan,
      -24 + 12 * k,
      150,
      46,
      7,
      k === 0 ? 15 : 10,
      2,
      1,
    );
  box(body, dark, 0, 151, -40, 90, 50, 8, 4);
  for (let k = 0; k < 5; k++)
    box(body, steel, 0, 137 + 7 * k, -45, 65, 3, 3, 1);
  for (let s of [-1, 1]) {
    drum(body, dark, 69 * s, 150, 0, 20, 7, "x");
    drum(body, steel, 73 * s, 150, 0, 14, 3, "x");
    drum(body, blue, 75 * s, 150, 0, 9, 3, "x");
    for (let j of [-1, 1])
      drum(body, steel, 51 * s, 149 + 14 * j, 39, 3, 4, "z");
  }
  drum(body, dark, 0, 183, 0, 33, 14);
  drum(body, gold, 0, 186, 0, 34, 5);
  box(head, shell, 0, 44, 0, 176, 88, 90, 22);
  box(head, steel, 0, 45, 41, 149, 76, 16, 8);
  box(head, black, 0, 45, 45, 144, 72, 17, 8);
  box(head, gold, 0, 14, 61, 77, 14, 36, 6);
  box(head, dark, 0, 6, 59, 69, 3, 31, 1);
  box(head, orange, 0, 2, 59, 65, 6, 31, 3);
  for (const s of [-1, 1]) {
    eyes.push(box(head, cyan, 39 * s, 49, 54, 15, 29, 5, 2.5));
    drum(head, dark, 17 * s, 21, 67, 3, 1);
    drum(head, dark, 86 * s, 44, 0, 22, 6, "x");
    drum(head, steel, 89 * s, 44, 0, 18, 4, "x");
    drum(head, gold, 92 * s, 44, 0, 13, 4, "x");
    drum(head, dark, 95 * s, 44, 0, 6, 3, "x");
    for (const j of [-1, 1])
      drum(head, steel, s * 59, 44 + 23 * j, -45, 3, 2, "z");
  }
  for (let j = -3; j <= 3; j++) box(head, dark, j * 9, 88, 0, 4, 2, 26, 1);
  box(head, steel, 0, 44, -44, 90, 47, 4, 2);
  for (let j = -2; j <= 2; j++)
    box(head, dark, 0, 44 + j * 7, -47, 62, 3, 2, 1);
  if (!lab) {
    drum(head, dark, 54, 89, -13, 11, 7);
    drum(head, steel, 54, 100, -13, 4, 19);
    drum(head, gold, 54, 112, -13, 8, 10);
  }
  const w = lab ? 570 : 345;
  const base = group(scene, lab ? 113 : 0, 0, 0);
  box(base, dark, 0, -17, 0, w - 6, 22, 210, 10);
  box(base, steel, 0, -7, 0, w, 10, 214, 5);
  box(base, 0xcfe1ed, 0, -2, 0, w - 8, 4, 205);
  for (let j = -1; j <= 1; j += 2) {
    for (let k = -1; k <= 1; k += 2)
      drum(base, dark, (w / 2 - 17) * j, 0.2, 86 * k, 4, 1);
    for (let m = -10; m <= 10; m++)
      box(
        base,
        0x638098,
        (m * (w - 80)) / 20,
        0.1,
        90 * j,
        1,
        0.5,
        m % 5 === 0 ? 14 : 6,
        0.2,
      );
  }
  box(base, black, 0, -14, 104, 92, 10, 4);
  for (let n = -3; n <= 3; n++) box(base, cyan, n * 11, -14, 107, 6, 4, 2, 1);
  function ring(g, r, t, c) {
    const m = mesh(
      g,
      c,
      cached("r" + [r, t], () => new T.TorusGeometry(r, t, 6, 48)),
      0,
      0,
      0,
    );
    m.rotation.x = Math.PI / 2;
    return m;
  }
  function segment() {
    const g = group(root, 0, 0, 0, 1);
    drum(g, dark, 0, 0, 0, 14, 53);
    box(g, steel, 0, 0, 0, 33, 36, 30, 5);
    box(g, shell, 0, 0, 15, 24, 25, 4);
    return g;
  }
  function connect(g, a, b) {
    g.position.copy(a).lerp(b, 0.5);
    g.scale.y = a.distanceTo(b) / 53;
    g.quaternion.setFromUnitVectors(up, b.clone().sub(a).normalize());
  }
  const legs = [-1, 1].map((s, j) => {
    const foot = group(root, s * 46, 0, 45, 2 + j * 2);
    const band = page === 1 ? (j ? orange : blue) : gold;
    box(foot, dark, 0, 3, -45, 68, 6, 90, 3);
    box(foot, gold, 0, 12, -45, 68, 14, 90, 6);
    box(foot, band, 0, 12, -45, 69, 6, 91, 3);
    for (let n = -1; n <= 1; n++) box(foot, band, n * 14, 19, -15, 7, 4, 20, 2);
    drum(foot, dark, 0, 20, -45, 21, 8);
    drum(foot, band, 0, 26, -45, 19, 7);
    const knee = group(root, 0, 0, 0, 1);
    drum(knee, dark, 0, 0, 0, 18, 40, "x");
    for (let dir of [-1, 1]) {
      drum(knee, steel, 21 * dir, 0, 0, 15, 4, "x");
      drum(knee, band, 24 * dir, 0, 0, 11, 4, "x");
      drum(knee, dark, 26 * dir, 0, 0, 5, 3, "x");
    }
    const thigh = segment(),
      shin = segment();
    for (const m of [knee, thigh, shin])
      m.traverse((child) => {
        child.userData.leg = j;
      });
    const pad = group(scene, s * 46, 0.65, 0);
    if (!lab) {
      box(pad, 0x1ccdb7, 0, 0, 0, 82, 1, 108, 1);
      ring(pad, 63, 1.3, 0x008775);
    }
    return { s, foot, knee, thigh, shin, pad };
  });
  const balance = group(scene);
  const point = mesh(balance, shell, new T.SphereGeometry(9, 18, 14), 0, 0, 0);
  const guide = drum(balance, blue, 0, 0, 0, 1.8, 1);
  const target = ring(balance, 11, 2, blue);
  balance.traverse((o) => {
    if (o.material) {
      o.material.depthTest = false;
      o.renderOrder = o === point ? 12 : 11;
    }
  });
  balance.visible = page !== 0;
  const shadowCanvas = document.createElement("canvas");
  shadowCanvas.width = shadowCanvas.height = 128;
  const ctx = shadowCanvas.getContext("2d"),
    grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, "rgba(10,30,60,.45)");
  grad.addColorStop(1, "rgba(10,30,60,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const shadowTexture = new T.CanvasTexture(shadowCanvas);
  const shadow = new T.Mesh(
    new T.PlaneGeometry(240, 164),
    new T.MeshBasicMaterial({
      map: shadowTexture,
      transparent: true,
      depthWrite: false,
    }),
  );
  shadow.rotation.x = -Math.PI / 2;
  scene.add(shadow);
  const hud = document.createElement("div");
  hud.className = "camera-tools";
  hud.innerHTML =
    '<button aria-label="확대" title="확대">＋</button><button aria-label="축소" title="축소">−</button><button title="처음 시점으로">원위치</button>';
  const label = document.createElement("span");
  label.className = "part-tag";
  canvas.className = "orbit";
  canvas.setAttribute("aria-hidden", "true");
  host.append(canvas, label, hud);
  host.classList.add("in-3d");
  const ray = new T.Raycaster(),
    cursor = new T.Vector2();
  let yaw,
    pitch,
    zoom,
    focus,
    span,
    hover,
    active = 0,
    current,
    drag;
  const center = new V(lab ? 97 : 0, lab ? 128 : 137, 0);
  function home() {
    yaw = lab ? 0.12 : 0.51;
    pitch = lab ? 0.11 : 0.28;
    zoom = 1;
    focus = center.clone();
  }
  home();
  function draw() {
    const width = host.clientWidth,
      height = host.clientHeight;
    if (!width || !height) return;
    const aspect = width / height;
    span = Math.max(lab ? 411 : 398, (lab ? 604 : 414) / aspect);
    camera.left = (-span * aspect) / 2;
    camera.right = -camera.left;
    camera.top = span / 2;
    camera.bottom = -camera.top;
    camera.zoom = zoom;
    camera.position
      .set(
        Math.sin(yaw) * Math.cos(pitch),
        Math.sin(pitch),
        Math.cos(yaw) * Math.cos(pitch),
      )
      .multiplyScalar(1100)
      .add(focus);
    camera.lookAt(focus);
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
    host.dataset.view = [yaw, pitch, zoom].map((n) => n.toFixed(3)).join(",");
    const id = hover?.id;
    let title;
    if (lab)
      title = drag?.tilt
        ? (active + 1) * 10 + "도 · 놓아 보세요"
        : "기울기 " + Math.round(Math.abs(current?.deg || 0)) + "도";
    else if (id === 3) title = "몸통 · 재생/멈춤";
    else if (page === 1)
      title =
        id === 0
          ? "머리 · 재생/멈춤"
          : id != null
            ? (hover.leg ?? (id === 4 ? 1 : 0))
              ? "주황 발목"
              : "파란 발목"
            : "흰 점 · 무게 중심";
    else title = ["머리", "무릎", "발", "몸통", "발"][id ?? active];
    label.textContent = title;
    hud.firstChild.disabled = zoom >= 2.9;
    hud.children[1].disabled = zoom <= 0.65;
  }
  function resize() {
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(host.clientWidth, host.clientHeight, false);
    draw();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  function pose(values) {
    current = values;
    const { choice, x, y, lift, toe, nod, deg = 0, z = 0, blink } = values;
    active = choice;
    if (lab) {
      root.position.set(x, z, 0);
      root.rotation.z = (-deg * Math.PI) / 180;
      point.position.set(
        x + 133.25 * Math.sin(-root.rotation.z),
        z + 133.25 * Math.cos(root.rotation.z),
        0,
      );
    } else {
      body.position.set(x, -y, 0);
      head.rotation.x = choice === 0 && page === 0 ? nod * 0.36 : 0;
      point.position.set(x, 138 - y, 0);
      for (const eye of eyes) eye.scale.y = 1 - 0.94 * blink;
    }
    guide.position.copy(point.position);
    guide.position.y /= 2;
    guide.scale.y = point.position.y;
    target.position.set(point.position.x, 2, 0);
    shadow.position.set(point.position.x, 1.3, 0);
    for (const [j, { s, foot, knee, thigh, shin, pad }] of legs.entries()) {
      const raised = lab ? 0 : choice === j ? lift : 0;
      pad.visible = raised < 0.5;
      foot.position.y = raised;
      foot.rotation.x = lab ? 0 : toe * 0.44;
      const a = new V(0, 27, -45)
        .applyQuaternion(foot.quaternion)
        .add(foot.position);
      const h = body.position.clone().add(new V(s * 40, 111, 0));
      const d = h.clone().sub(a);
      const k = h.clone().lerp(a, 0.5);
      if (!lab)
        k.addScaledVector(
          new V(0, -d.z, d.y).normalize(),
          Math.sqrt(Math.max(0, 56 ** 2 - d.lengthSq() / 4)),
        );
      knee.position.copy(k);
      connect(shin, a, k);
      connect(thigh, k, h);
    }
    for (const m of clickable) {
      const id = m.userData.id;
      const lit = hover
        ? hover.id === id && hover.leg === m.userData.leg
        : page === 0 && (id === active || (id === 4 && active === 2));
      if (m.material.color.getHex() !== cyan) {
        m.material.emissive.setHex(lit ? 0x054980 : 0);
        m.material.emissiveIntensity = hover?.id != null ? 0.58 : 0.24;
      }
    }
    draw();
  }
  function hit(e) {
    const rect = canvas.getBoundingClientRect();
    cursor.set(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      1 - ((e.clientY - rect.top) / rect.height) * 2,
    );
    ray.setFromCamera(cursor, camera);
    return ray.intersectObjects(clickable, false)[0]?.object.userData;
  }
  function magnify(factor, cx = 0, cy = 0) {
    const next = clamp(zoom * factor, 0.65, 2.9);
    const offset = new V(cx * camera.right, cy * camera.top, 0).applyQuaternion(
      camera.quaternion,
    );
    focus.addScaledVector(offset, 1 / zoom - 1 / next);
    if (next <= 1) focus.copy(center);
    zoom = next;
    draw();
  }
  const pointers = new Map();
  let pinch = 0;
  const dist = () => {
    const [a, b] = [...pointers.values()];
    return Math.hypot(a.x - b.x, a.y - b.y);
  };
  canvas.onpointerdown = (e) => {
    if (e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size > 1) {
      pinch = dist();
      drag = null;
      return;
    }
    const part = hit(e);
    drag = {
      part,
      x: e.clientX,
      y: e.clientY,
      yaw,
      pitch,
      choice: active,
      tilt: lab && !!part,
      moved: false,
    };
  };
  canvas.onpointermove = (e) => {
    if (!pointers.has(e.pointerId)) {
      const item = hit(e);
      canvas.style.cursor = item ? "pointer" : "grab";
      if (hover !== item) {
        hover = item;
        pose(current);
      }
      return;
    }
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size > 1) {
      const d = dist();
      const [a, b] = [...pointers.values()],
        r = canvas.getBoundingClientRect();
      if (pinch > 1)
        magnify(
          d / pinch,
          (a.x + b.x - 2 * r.left) / r.width - 1,
          1 - (a.y + b.y - 2 * r.top) / r.height,
        );
      pinch = d;
      return;
    }
    if (!drag) return;
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    if (Math.hypot(dx, dy) < 5 && !drag.moved) return;
    drag.moved = true;
    canvas.style.cursor = "grabbing";
    if (drag.tilt) {
      const v = clamp(drag.choice + Math.round(dx / 36), 0, 3);
      actions.preview(v);
    } else {
      yaw = drag.yaw - dx * 0.009;
      pitch = clamp(drag.pitch + dy * 0.009, -0.06, 1.29);
      draw();
    }
  };
  function finish(e) {
    pointers.delete(e.pointerId);
    const d = drag;
    drag = null;
    hover = null;
    canvas.style.cursor = "grab";
    if (e.type === "pointerup" && d && !d.part && !d.moved)
      yaw +=
        e.clientX < canvas.getBoundingClientRect().left + host.clientWidth / 2
          ? -0.52
          : 0.52;
    if (e.type === "pointerup" && d?.part) {
      const { id, leg } = d.part;
      if (lab) actions.start(d.moved ? active : (active + 1) % 4);
      else if (!d.moved) {
        if (id === 3 || (page === 1 && id === 0)) actions.toggle();
        else
          actions.start(
            page === 1 ? (leg ?? (id === 4 ? 1 : 0)) : Math.min(id, 2),
          );
      }
    }
    pose(current);
  }
  canvas.onpointerup = canvas.onpointercancel = finish;
  canvas.onpointerleave = () => {
    if (!drag && hover) {
      hover = null;
      pose(current);
    }
  };
  canvas.onwheel = (e) => {
    e.preventDefault();
    hit(e);
    magnify(Math.exp(-clamp(e.deltaY, -150, 150) * 0.0025), cursor.x, cursor.y);
  };
  hud.children[0].onclick = () => magnify(1.25);
  hud.children[1].onclick = () => magnify(0.8);
  hud.children[2].onclick = () => {
    home();
    draw();
  };
  function key(e) {
    if (e.target !== host) return;
    switch (e.key) {
      case "Enter":
      case " ":
        actions.toggle();
        break;
      case "ArrowRight":
        yaw += 0.2;
        break;
      case "ArrowLeft":
        yaw -= 0.2;
        break;
      case "ArrowUp":
        pitch = Math.min(1.29, pitch + 0.14);
        break;
      case "ArrowDown":
        pitch = Math.max(-0.06, pitch - 0.14);
        break;
      case "+":
      case "=":
        magnify(1.25);
        break;
      case "-":
        magnify(0.8);
        break;
      case "Home":
        home();
        break;
      default:
        return;
    }
    e.preventDefault();
    e.stopPropagation();
    draw();
  }
  host.addEventListener("keydown", key);
  return {
    pose,
    dispose() {
      observer.disconnect();
      scene.traverse((m) => m.material?.dispose());
      shapes.forEach((g) => g.dispose());
      point.geometry.dispose();
      shadow.geometry.dispose();
      shadowTexture.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      host.removeEventListener("keydown", key);
      host.classList.remove("in-3d");
      delete host.dataset.view;
      canvas.remove();
      label.remove();
      hud.remove();
    },
  };
}
