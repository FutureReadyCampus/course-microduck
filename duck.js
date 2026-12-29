import * as T from "three";
let model;
export async function loadDuck() {
  if (!model)
    model = fetch(new URL("./microduck.bin", import.meta.url)).then(
      async (r) => {
        if (!r.ok) throw Error("Microduck " + r.status);
        const bytes = await r.arrayBuffer(),
          size = new DataView(bytes).getUint32(0, true);
        const meta = JSON.parse(
          new TextDecoder().decode(new Uint8Array(bytes, 4, size)),
        );
        return { ...meta, bytes, start: size + 4 };
      },
    );
  return model;
}
const colors = {
  eye: 0xffac0e,
  face_part: 0x716d63,
  top_head_shell: 0xfaf9ef,
  bottom_head_shell: 0xe9790a,
  flash_lens: 0x131821,
  neck: 0xbec3ca,
  neck_pitch: 0xd3cbbc,
  left_shell: 0xf7f6e9,
  right_shell: 0xf7f6e9,
  jaw: 0xff8712,
};
export const units = [
  ["머리 덮개", "머리 위의 둥근 덮개가 안쪽 부품을 감싸요.", [99, 72, -54]],
  ["눈과 얼굴", "가운데 둥근 눈이 들어가는 자리를 보세요.", [-123, 37, 65]],
  ["부리", "아래턱은 옆에 있는 축을 중심으로 벌어져요.", [-121, -27, 44]],
  ["배터리", "몸통 뒤에 끼워서 로봇에 전기를 공급해요.", [117, 56, -72]],
  ["몸통 덮개", "덮개 안에 다리를 움직이는 모터가 숨어 있어요.", [114, 2, 0]],
  ["두 다리", "무릎과 발목이 각각 다른 축을 중심으로 움직여요.", [81, -30, 0]],
];
function unit(key, joint) {
  if (key === "top_head_shell") return 0;
  if (["face_part", "eye", "flash_lens"].includes(key)) return 1;
  if (joint === "mouth" || key === "soft_mouth_top") return 2;
  if (key.startsWith("np_")) return 3;
  if (["left_shell", "right_shell"].includes(key)) return 4;
  if (/^(right|left)_/.test(joint)) return 5;
  return -1;
}
export function makeDuck(data, root, page, clickable, shapes) {
  const nodes = {},
    groups = [],
    lines = [],
    ghosts = [],
    v = (...a) => new T.Vector3(...a);
  for (const [name, parent, pos, axis] of data.joints) {
    const node = new T.Group();
    node.axis = v(...axis);
    node.origin = v(...pos);
    node.position.copy(node.origin);
    if (parent) node.position.sub(nodes[parent].origin);
    (nodes[parent] || root).add(node);
    nodes[name] = node;
  }
  for (const [key, joint, offset, q] of data.parts) {
    if (!shapes.has(key)) {
      const [i, n, m] = data.meshes[key],
        a = i + data.start;
      const geo = new T.BufferGeometry();
      geo.setAttribute(
        "position",
        new T.BufferAttribute(new Float32Array(data.bytes, a, n * 3), 3),
      );
      geo.setIndex(
        new T.BufferAttribute(new Uint16Array(data.bytes, a + 12 * n, m), 1),
      );
      geo.computeVertexNormals();
      shapes.set(key, geo);
    }
    const leg = joint.startsWith("left_")
      ? 1
      : joint.startsWith("right_")
        ? 0
        : undefined;
    const idx = unit(key, joint);
    const id =
      leg != null
        ? joint.endsWith("ankle")
          ? 2 + leg * 2
          : 1
        : joint === "base"
          ? 3
          : 0;
    const color =
      page === 1 && id !== 3 && /ankle|foot|sole/.test(key)
        ? leg
          ? 0xff7812
          : 0x1679ed
        : (colors[key] ??
          (/jaw|sole|mouth|foot|ankle/.test(key)
            ? 0xff9812
            : /bearing|plate|sleeve/.test(key)
              ? 0xaab8bf
              : /upper_leg|^leg_|hip_l/.test(key)
                ? 0xe4ddd1
                : /xl330|np_/.test(key)
                  ? 0x303743
                  : 0x495364));
    const m = new T.Mesh(
      shapes.get(key),
      new T.MeshStandardMaterial({
        color,
        roughness: 0.55,
        metalness: /bearing|plate/.test(key) ? 0.42 : 0.07,
      }),
    );
    m.userData = { id, leg, idx, key };
    m.position.copy(v(...offset).sub(nodes[joint].origin));
    m.quaternion.fromArray(q);
    m.rest = m.position.clone();
    nodes[joint].add(m);
    clickable.push(m);
    if (idx >= 0) {
      m.travel = v(...units[idx][2]);
      if ((idx === 4 && key === "right_shell") || (idx === 5 && !leg))
        m.travel.x *= -1;
      if (key === "eye") m.travel.z += 49;
      if (key.startsWith("sole")) m.travel.y -= 15;
      if (page === 0) {
        const ghost = new T.Mesh(
          m.geometry,
          new T.MeshBasicMaterial({
            color: 0x00dfac,
            transparent: true,
            opacity: 0.42,
            depthWrite: false,
          }),
        );
        ghost.position.copy(m.rest);
        ghost.quaternion.copy(m.quaternion);
        nodes[joint].add(ghost);
        ghosts.push([ghost, idx]);
      }
      groups.push(m);
      if (
        [
          "top_head_shell",
          "eye",
          "jaw",
          "left_shell",
          "right_shell",
          "leg_right",
          "leg_left",
        ].includes(key) ||
        idx === 3
      ) {
        m.geometry.computeBoundingSphere();
        const anchor = m.geometry.boundingSphere.center
          .clone()
          .applyQuaternion(m.quaternion)
          .add(m.rest);
        const geo = new T.BufferGeometry().setFromPoints([
          anchor,
          anchor.clone().add(m.travel),
        ]);
        shapes.set("guide" + key, geo);
        const line = new T.Line(
          geo,
          new T.LineDashedMaterial({
            color: 0x257ab5,
            dashSize: 6,
            gapSize: 5,
            transparent: true,
            opacity: 0.8,
          }),
        );
        line.computeLineDistances();
        line.position.copy(anchor);
        line.geometry.translate(-anchor.x, -anchor.y, -anchor.z);
        nodes[joint].add(line);
        lines.push([line, idx]);
      }
    }
  }
  function turn(name, r) {
    const n = nodes[name];
    n.quaternion.setFromAxisAngle(n.axis, r);
  }
  return function move(values, spread, progress, bench) {
    const { cheer = 0, held = -1, part = -1, pulse = 0 } = bench || {};
    for (const [ghost, i] of ghosts) ghost.visible = held === i;
    const { choice, x, y, lift, toe, nod } = values;
    const lean = page === 1 ? x : 0;
    const bend = page === 0 && choice === 1 ? (y + 16) * 0.65 : 0;
    const heel = page === 0 ? toe : 0;
    const height = 116 - bend + heel * 14 - Math.abs(lean) * 0.27;
    nodes.base.position.set(
      lean,
      height +
        spread * 23 +
        (part === 5 ? pulse * 21 : 0) +
        Math.abs(cheer) * 13,
      0,
    );
    turn("head_pitch", page === 0 && choice === 0 ? nod * 0.4 : 0);
    turn(
      "mouth",
      (part === 2 ? pulse : Math.abs(cheer)) * 0.45 +
        (page === 0 && choice === 0 ? nod * 0.25 : 0),
    );
    turn("head_yaw", cheer * 0.52 + (part === 1 ? pulse * 0.48 : 0));
    turn("head_roll", part === 0 ? pulse * 0.24 : 0);
    for (const [j, side] of ["right_", "left_"].entries()) {
      const s = j ? 1 : -1;
      const dy =
        height - 17.5 - 25.06 - (choice === j ? lift || 0 : 0) - heel * 13;
      const roll = T.MathUtils.clamp(Math.atan2(-lean, dy), -0.36, 0.36);
      const h =
        (dy + 32.5 * s * Math.sin(roll) + 20 * Math.abs(Math.sin(roll))) /
        Math.cos(roll);
      const d = Math.min(83.98, Math.hypot(h, 10)),
        a = Math.acos(d / 84),
        b = Math.atan2(10, h);
      const hip = b + a - Math.atan2(35.7771, 22),
        shin = b - a;
      turn(side + "hip_roll", roll);
      turn(side + "hip_pitch", hip * s);
      turn(side + "knee", (hip - shin) * s);
      turn(side + "ankle", (heel * 0.42 - shin) * s);
    }
    for (const [line, i] of lines) {
      line.visible = progress[i] > 0.01;
      line.scale.setScalar(progress[i]);
    }
    for (const m of groups)
      m.position
        .copy(m.rest)
        .addScaledVector(m.travel, progress[m.userData.idx]);
  };
}
