"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Component, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import * as THREE from "three";

class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) return null;
    return this.props.children;
  }
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  return reduced;
}

type Palette = {
  skin: string;
  skinShade: string;
  socket: string;
  blush: string;
  lid: string;
  hair: string;
  coat: string;
  vest: string;
  cravat: string;
  shirt: string;
  trouser: string;
  stripe: string;
  shoe: string;
  lip: string;
  lipUpper: string;
  lipLower: string;
};

function palette(): Palette {
  return {
    skin: "#c99472",
    skinShade: "#a87355",
    socket: "#96624d",
    blush: "#c47f66",
    lid: "#b47e62",
    hair: "#151716",
    coat: "#282a28",
    vest: "#383a37",
    cravat: "#d7d1c2",
    shirt: "#e7e1d4",
    trouser: "#222523",
    stripe: "#494b46",
    shoe: "#111312",
    lip: "#573229",
    lipUpper: "#8d5244",
    lipLower: "#a05f4e",
  };
}

const smooth = (from: number, to: number, value: number) => {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

const bump = (value: number, center: number, spread: number) =>
  Math.exp(-(((value - center) / spread) ** 2));

const vec = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

const mix = new THREE.Color();

function seeded(seed: number) {
  let value = seed;
  return () => {
    value = (value * 16807) % 2147483647;
    return (value - 1) / 2147483646;
  };
}

function mergeTubes(paths: THREE.Vector3[][], radius: number, segments: number, radial = 4) {
  const positions: number[] = [];
  const index: number[] = [];
  paths.forEach((points) => {
    const tube = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), segments, radius, radial, false);
    const offset = positions.length / 3;
    positions.push(...Array.from(tube.attributes.position.array));
    index.push(...Array.from(tube.index!.array, (i) => i + offset));
    tube.dispose();
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

const HEAD_ROWS = 80;
const HEAD_COLS = 96;
const HEAD_DEPTH = 0.86;
const HEAD_PROFILE = new THREE.SplineCurve(
  [
    [0.006, 0.02],
    [0.05, 0.027],
    [0.077, 0.047],
    [0.097, 0.077],
    [0.109, 0.117],
    [0.115, 0.16],
    [0.123, 0.2],
    [0.12, 0.25],
    [0.103, 0.3],
    [0.072, 0.335],
    [0.012, 0.355],
  ].map(([radius, y]) => new THREE.Vector2(radius, y)),
).getPoints(HEAD_ROWS);

function radiusAt(y: number) {
  for (let i = 1; i < HEAD_PROFILE.length; i += 1) {
    const a = HEAD_PROFILE[i - 1];
    const b = HEAD_PROFILE[i];
    if (y <= b.y) return Math.max(0, a.x + ((b.x - a.x) * (y - a.y)) / (b.y - a.y || 1));
  }
  return 0;
}

function faceDepth(x: number, y: number, weight: number) {
  const ax = Math.abs(x);
  const fold = 0.028 + (0.125 - y) * 0.3;
  const depth =
    0.0075 * bump(ax, 0.076, 0.026) * bump(y, 0.17, 0.026) -
    0.0055 * bump(ax, 0.066, 0.03) * bump(y, 0.11, 0.028) +
    0.006 * bump(ax, 0.035, 0.05) * bump(y, 0.244, 0.013) -
    0.0045 * bump(ax, 0.045, 0.02) * bump(y, 0.22, 0.015) +
    0.004 * bump(ax, 0, 0.07) * bump(y, 0.285, 0.03) +
    0.0035 * bump(ax, 0, 0.026) * bump(y, 0.0835, 0.011) +
    0.0035 * bump(ax, 0, 0.024) * bump(y, 0.0645, 0.011) -
    0.003 * bump(ax, 0, 0.026) * bump(y, 0.0515, 0.006) +
    0.008 * bump(ax, 0, 0.026) * bump(y, 0.037, 0.016) -
    0.0025 * bump(ax, fold, 0.008) * bump(y, 0.1, 0.026) -
    0.002 * bump(ax, 0, 0.03) * bump(y, 0.0745, 0.0035);
  return depth * weight;
}

function faceZ(x: number, y: number) {
  const radius = radiusAt(y);
  return HEAD_DEPTH * Math.sqrt(Math.max(0, radius * radius - x * x)) + faceDepth(x, y, 1);
}

function faceColor(out: THREE.Color, colors: Palette, x: number, y: number, weight: number) {
  const ax = Math.abs(x);
  const tint = (color: string, amount: number) => out.lerp(mix.set(color), Math.min(1, amount * weight));
  out.set(colors.skin);
  tint(colors.socket, 0.5 * bump(ax, 0.046, 0.027) * bump(y, 0.218, 0.017));
  tint(colors.skinShade, 0.3 * bump(ax, 0.045, 0.025) * bump(y, 0.19, 0.01));
  tint(colors.blush, 0.22 * bump(ax, 0.075, 0.03) * bump(y, 0.14, 0.035));
  tint(colors.skinShade, 0.2 * bump(ax, 0, 0.04) * bump(y, 0.093, 0.015));
}

function createHeadGeometry(colors: Palette) {
  const positions: number[] = [];
  const shades: number[] = [];
  const index: number[] = [];
  const color = new THREE.Color();
  HEAD_PROFILE.forEach(({ x: radius, y }, row) => {
    const r = Math.max(0, radius);
    for (let col = 0; col <= HEAD_COLS; col += 1) {
      const phi = -Math.PI + (col / HEAD_COLS) * Math.PI * 2;
      const x = r * Math.sin(phi);
      const weight = smooth(1.5, 0.9, Math.abs(phi));
      positions.push(x, y, HEAD_DEPTH * r * Math.cos(phi) + faceDepth(x, y, weight));
      faceColor(color, colors, x, y, weight);
      shades.push(color.r, color.g, color.b);
      if (row && col) {
        const a = (row - 1) * (HEAD_COLS + 1) + col - 1;
        const c = row * (HEAD_COLS + 1) + col - 1;
        index.push(a, a + 1, c, a + 1, c + 1, c);
      }
    }
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(shades, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

function createRibbon(points: [number, number][], widths: number[], lift: number) {
  const positions: number[] = [];
  const index: number[] = [];
  points.forEach(([x, y], i) => {
    const half = widths[i] / 2;
    positions.push(x, y + half, faceZ(x, y + half) + lift, x, y - half, faceZ(x, y - half) + lift);
    if (i) index.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2);
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

const BROW_POINTS: [number, number][] = [
  [0.012, 0.2525],
  [0.024, 0.2565],
  [0.037, 0.2585],
  [0.05, 0.258],
  [0.062, 0.2545],
  [0.071, 0.2495],
];
const BROW_WIDTHS = [0.0085, 0.0095, 0.0098, 0.0088, 0.0065, 0.0035];

function createBrow(side: 1 | -1) {
  return createRibbon(
    BROW_POINTS.map(([x, y]): [number, number] => [x * side, y]),
    BROW_WIDTHS,
    0.0022,
  );
}

function createBrowHairs(side: 1 | -1) {
  const random = seeded(31 + side);
  const last = BROW_POINTS.length - 1;
  const paths = Array.from({ length: 18 }, (_, i) => {
    const s = i / 17;
    const k = Math.min(last - 0.001, s * last);
    const n = Math.floor(k);
    const f = k - n;
    const x0 = BROW_POINTS[n][0] + (BROW_POINTS[n + 1][0] - BROW_POINTS[n][0]) * f;
    const y0 = BROW_POINTS[n][1] + (BROW_POINTS[n + 1][1] - BROW_POINTS[n][1]) * f - 0.003 + random() * 0.004;
    const dx = 0.007 + random() * 0.002;
    const dy = 0.0045 * (1 - 1.6 * s);
    return [0, 0.5, 1].map((t) => {
      const x = x0 + dx * t;
      const y = y0 + dy * t + (t === 0.5 ? 0.0008 : 0);
      return vec(x * side, y, faceZ(x, y) + 0.0032);
    });
  });
  return mergeTubes(paths, 0.0011, 4);
}

const mouthY = (x: number) => 0.0745 + 0.0006 * (x / 0.026) ** 2;
const LIP_X = Array.from({ length: 13 }, (_, i) => -0.027 + i * 0.0045);

function createLip(upper: boolean) {
  const thickness = LIP_X.map((x) => {
    const t = (Math.abs(x) / 0.027) ** 2;
    return upper ? 0.0085 * (1 - 0.8 * t) + 0.0012 : 0.0105 * (1 - 0.85 * t) + 0.0012;
  });
  const points = LIP_X.map((x, i): [number, number] => [
    x,
    mouthY(x) + (upper ? 1 : -1) * (thickness[i] / 2),
  ]);
  return createRibbon(points, thickness, upper ? 0.0016 : 0.0019);
}

function createMouth() {
  const points = Array.from({ length: 9 }, (_, i) => {
    const x = -0.028 + i * 0.007;
    const y = mouthY(x);
    return vec(x, y, faceZ(x, y) + 0.0017);
  });
  return mergeTubes([points], 0.0013, 16);
}

const STACHE_X = Array.from({ length: 13 }, (_, i) => -0.036 + i * 0.006);
const stacheY = (x: number) => 0.0885 - 0.005 * (Math.abs(x) / 0.036) ** 1.4;
const stacheWidth = (x: number) => 0.0085 * (1 - 0.7 * (Math.abs(x) / 0.036) ** 1.8) + 0.002;

function createMustache() {
  return createRibbon(
    STACHE_X.map((x): [number, number] => [x, stacheY(x)]),
    STACHE_X.map(stacheWidth),
    0.0026,
  );
}

function createMustacheHairs() {
  const random = seeded(53);
  const paths = Array.from({ length: 30 }, (_, i) => {
    const x = -0.034 + (i / 29) * 0.068;
    const y = stacheY(x) + 0.003 - random() * 0.002;
    const out = Math.sign(x) * (0.0025 + random() * 0.002);
    return [0, 0.5, 1].map((t) => {
      const px = x + out * t;
      const py = y - 0.0075 * t;
      return vec(px, py, faceZ(px, py) + 0.0034);
    });
  });
  return mergeTubes(paths, 0.0011, 4);
}

const HAIR_CENTER = 0.2;
const HAIRLINE: [number, number][] = [
  [0, 0.292],
  [0.5, 0.288],
  [0.9, 0.276],
  [1.3, 0.25],
  [1.6, 0.2],
  [2, 0.17],
  [2.6, 0.13],
  [Math.PI, 0.1],
];

function hairlineY(phi: number) {
  const a = Math.abs(phi);
  const wave = 0.004 * Math.sin(phi * 9) * smooth(2.2, 0.8, a);
  for (let i = 1; i < HAIRLINE.length; i += 1) {
    const [a1, y1] = HAIRLINE[i];
    if (a <= a1) {
      const [a0, y0] = HAIRLINE[i - 1];
      return y0 + ((y1 - y0) * (a - a0)) / (a1 - a0) + wave;
    }
  }
  return HAIRLINE[HAIRLINE.length - 1][1];
}

function hairTheta(phi: number) {
  return Math.acos(THREE.MathUtils.clamp((hairlineY(phi) - HAIR_CENTER) / 0.168, -1, 1));
}

function hairPoint(phi: number, theta: number, extra = 0) {
  const front = Math.max(0, Math.cos(phi));
  const crown = bump(theta, 0.65, 0.5);
  const left = bump(phi, -0.6, 0.6);
  const rx = 0.14 + extra;
  const ry = 0.168 + extra + 0.055 * front * crown + 0.014 * left * crown;
  const rz = 0.12 + extra + 0.03 * front * crown;
  return vec(
    rx * Math.sin(theta) * Math.sin(phi),
    HAIR_CENTER + ry * Math.cos(theta),
    rz * Math.sin(theta) * Math.cos(phi) - 0.008,
  );
}

function createHairCap() {
  const cols = 96;
  const rows = 40;
  const positions: number[] = [];
  const index: number[] = [];
  for (let row = 0; row <= rows; row += 1) {
    for (let col = 0; col <= cols; col += 1) {
      const phi = -Math.PI + (col / cols) * Math.PI * 2;
      positions.push(...hairPoint(phi, hairTheta(phi) * (row / rows)).toArray());
      if (row && col) {
        const a = (row - 1) * (cols + 1) + col - 1;
        const c = row * (cols + 1) + col - 1;
        index.push(a, c, a + 1, a + 1, c, c + 1);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

const partPhi = (theta: number) => 0.28 + 0.3 * (0.9 - theta);

function createHairPart() {
  const points = Array.from({ length: 8 }, (_, i) => {
    const theta = 0.88 - i * 0.09;
    return hairPoint(partPhi(theta), theta, 0.0026);
  });
  return mergeTubes([points], 0.0014, 16);
}

function createHairStrands() {
  const random = seeded(7);
  const paths: THREE.Vector3[][] = [];
  const add = (phi0: number, length: number, drift: number, wave: number) => {
    const theta0 = hairTheta(phi0) - 0.012;
    paths.push(
      Array.from({ length: 9 }, (_, i) => {
        const s = i / 8;
        const theta = Math.max(0.14, theta0 - length * s);
        const phi = phi0 + drift * s + Math.sin(s * 6 + wave) * 0.025;
        return hairPoint(phi, theta, 0.0022);
      }),
    );
  };
  for (let i = 0; i < 56; i += 1) {
    const phi0 = -1.15 + (2.3 * i) / 55 + (random() - 0.5) * 0.03;
    const toPart = phi0 - partPhi(hairTheta(phi0));
    if (Math.abs(toPart) < 0.05) continue;
    add(phi0, 0.45 + random() * 0.25, Math.sign(toPart) * (0.2 + random() * 0.3), random() * 6);
  }
  for (let i = 0; i < 36; i += 1) {
    const side = i % 2 ? 1 : -1;
    add(side * (1.15 + random() * 1.9), 0.35 + random() * 0.35, side * (0.12 + random() * 0.2), random() * 6);
  }
  return mergeTubes(paths, 0.0017, 16);
}

function createFaceParts(colors: Palette) {
  return {
    skin: createHeadGeometry(colors),
    hair: createHairCap(),
    strands: createHairStrands(),
    part: createHairPart(),
    brows: ([-1, 1] as const).map((side) => ({
      side,
      ribbon: createBrow(side),
      hairs: createBrowHairs(side),
    })),
    upperLip: createLip(true),
    lowerLip: createLip(false),
    mouth: createMouth(),
    mustache: createMustache(),
    mustacheHairs: createMustacheHairs(),
  };
}

function createRopeStrand(phase: number) {
  const points = Array.from({ length: 64 }, (_, index) => {
    const progress = index / 63;
    const angle = progress * Math.PI * 2 * 7 + phase;
    return new THREE.Vector3(
      Math.cos(angle) * 0.007,
      1.98 - progress * 0.56,
      -0.105 + Math.sin(angle) * 0.007,
    );
  });
  const curve = new THREE.CatmullRomCurve3(points);
  return new THREE.TubeGeometry(curve, 144, 0.0022, 6, false);
}

function createCoat() {
  const points = [
    new THREE.Vector2(0.145, 0),
    new THREE.Vector2(0.14, 0.09),
    new THREE.Vector2(0.132, 0.26),
    new THREE.Vector2(0.128, 0.43),
    new THREE.Vector2(0.142, 0.55),
    new THREE.Vector2(0.172, 0.64),
    new THREE.Vector2(0.18, 0.7),
    new THREE.Vector2(0.145, 0.74),
    new THREE.Vector2(0.072, 0.76),
  ];
  const geometry = new THREE.LatheGeometry(points, 36);
  geometry.computeVertexNormals();
  return geometry;
}

function createLapel(side: 1 | -1) {
  const shape = new THREE.Shape();
  shape.moveTo(side * 0.052, 0.72);
  shape.lineTo(side * 0.14, 0.65);
  shape.lineTo(side * 0.104, 0.58);
  shape.lineTo(side * 0.043, 0.39);
  shape.lineTo(side * 0.046, 0.59);
  shape.lineTo(side * 0.09, 0.67);
  shape.closePath();
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.018,
    bevelEnabled: true,
    bevelSegments: 2,
    bevelSize: 0.004,
    bevelThickness: 0.003,
    curveSegments: 8,
  });
  geometry.translate(0, 0, 0.086);
  return geometry;
}

function createWaistcoat() {
  const shape = new THREE.Shape();
  shape.moveTo(-0.057, 0.62);
  shape.lineTo(0.057, 0.62);
  shape.lineTo(0.045, 0.13);
  shape.lineTo(0, 0.08);
  shape.lineTo(-0.045, 0.13);
  shape.closePath();
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.012,
    bevelEnabled: true,
    bevelSegments: 2,
    bevelSize: 0.003,
    bevelThickness: 0.002,
  });
  geometry.translate(0, 0, 0.086);
  return geometry;
}

function createCravat() {
  const shape = new THREE.Shape();
  shape.moveTo(-0.022, 0.65);
  shape.lineTo(0.022, 0.65);
  shape.lineTo(0.015, 0.48);
  shape.lineTo(0, 0.43);
  shape.lineTo(-0.015, 0.48);
  shape.closePath();
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.012,
    bevelEnabled: true,
    bevelSegments: 2,
    bevelSize: 0.002,
    bevelThickness: 0.002,
  });
  geometry.translate(0, 0, 0.094);
  return geometry;
}

function createSleeve(side: 1 | -1) {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(side * 0.105, 1.3, 0.015),
    new THREE.Vector3(side * 0.155, 1.2, 0.035),
    new THREE.Vector3(side * 0.19, 1.02, 0.05),
    new THREE.Vector3(side * 0.178, 0.87, 0.058),
    new THREE.Vector3(side * 0.17, 0.73, 0.06),
  ]);
  return new THREE.TubeGeometry(curve, 40, 0.038, 16, false);
}

function Ear({ side, colors }: { side: 1 | -1; colors: Palette }) {
  return (
    <group position={[side * 0.118, 0.155, -0.004]} rotation={[0, -side * 0.3, side * -0.06]} scale={[side * 0.88, 0.88, 0.88]}>
      <mesh scale={[0.012, 0.05, 0.028]} castShadow>
        <sphereGeometry args={[1, 24, 18]} />
        <meshStandardMaterial color={colors.skin} roughness={0.76} />
      </mesh>
      <mesh position={[0.006, 0.001, 0]} rotation={[0, Math.PI / 2, 0]} scale={[1, 1.75, 1]} castShadow>
        <torusGeometry args={[0.0235, 0.0045, 10, 32]} />
        <meshStandardMaterial color={colors.skin} roughness={0.76} />
      </mesh>
      <mesh position={[0.0105, -0.002, 0.002]} scale={[0.003, 0.021, 0.0125]}>
        <sphereGeometry args={[1, 16, 12]} />
        <meshStandardMaterial color={colors.socket} roughness={0.85} />
      </mesh>
      <mesh position={[0.0125, 0.012, -0.006]} rotation={[0.3, 0, 0]} scale={[0.0028, 0.02, 0.0045]}>
        <sphereGeometry args={[1, 12, 10]} />
        <meshStandardMaterial color={colors.skin} roughness={0.8} />
      </mesh>
      <mesh position={[0.0105, -0.004, 0.022]} scale={[0.004, 0.006, 0.005]}>
        <sphereGeometry args={[1, 12, 10]} />
        <meshStandardMaterial color={colors.skin} roughness={0.8} />
      </mesh>
      <mesh position={[0.004, -0.045, 0.002]} scale={[0.0075, 0.012, 0.0115]} castShadow>
        <sphereGeometry args={[1, 16, 12]} />
        <meshStandardMaterial color={colors.skin} roughness={0.78} />
      </mesh>
    </group>
  );
}

function Eye({ side, z, colors }: { side: 1 | -1; z: number; colors: Palette }) {
  const lines = useMemo(() => {
    const arc = (y0: number, bow: number, pad: number) =>
      Array.from({ length: 9 }, (_, i) => {
        const x = -0.0195 + (i / 8) * 0.039;
        const y = y0 - bow * (x / 0.0195) ** 2;
        const depth = Math.sqrt(Math.max(0.04, 1 - (x / 0.0185) ** 2 - (y / 0.0135) ** 2));
        return vec(x, y, 0.0125 * depth + pad);
      });
    const crease = Array.from({ length: 7 }, (_, i) => {
      const x = -0.0165 + (i / 6) * 0.033;
      const y = 0.0118 + 0.0022 * (1 - (x / 0.0165) ** 2);
      const depth = Math.sqrt(Math.max(0.03, 1 - ((y - 0.0125) / 0.0075) ** 2 - (x / 0.021) ** 2));
      return vec(x, y, 0.0036 + 0.0128 * depth + 0.0004);
    });
    return {
      top: mergeTubes([arc(0.0065, 0.0058, 0.0009)], 0.0016, 16),
      bottom: mergeTubes([arc(-0.0058, -0.0022, 0.0006)], 0.0009, 16),
      crease: mergeTubes([crease], 0.001, 12),
    };
  }, []);
  return (
    <group position={[side * 0.047, 0.22, z]} rotation={[0, 0, side * 0.06]} scale={1.45}>
      <mesh scale={[0.0185, 0.0135, 0.0125]}>
        <sphereGeometry args={[1, 24, 18]} />
        <meshStandardMaterial color="#e6d9c8" roughness={0.4} />
      </mesh>
      <mesh position={[-0.0015, -0.0004, 0.0108]} scale={[0.0069, 0.0069, 0.0032]}>
        <sphereGeometry args={[1, 24, 16]} />
        <meshStandardMaterial color="#2b1a12" roughness={0.35} />
      </mesh>
      <mesh position={[-0.0015, -0.0004, 0.0112]} scale={[0.0047, 0.0047, 0.003]}>
        <sphereGeometry args={[1, 20, 14]} />
        <meshStandardMaterial color="#5a3a28" roughness={0.35} />
      </mesh>
      <mesh position={[-0.0015, -0.0004, 0.0128]} scale={[0.0027, 0.0027, 0.0018]}>
        <sphereGeometry args={[1, 16, 12]} />
        <meshStandardMaterial color="#080605" roughness={0.3} />
      </mesh>
      <mesh position={[-0.0039, 0.0028, 0.0145]} scale={0.0015}>
        <sphereGeometry args={[1, 8, 8]} />
        <meshBasicMaterial color="#fff7ea" />
      </mesh>
      <mesh position={[0, 0.0125, 0.0036]} scale={[0.021, 0.0075, 0.0128]}>
        <sphereGeometry args={[1, 28, 18]} />
        <meshStandardMaterial color={colors.lid} roughness={0.72} />
      </mesh>
      <mesh position={[0, -0.0115, 0.0033]} scale={[0.0205, 0.007, 0.0128]}>
        <sphereGeometry args={[1, 28, 18]} />
        <meshStandardMaterial color={colors.lid} roughness={0.72} />
      </mesh>
      <mesh geometry={lines.crease}>
        <meshStandardMaterial color={colors.socket} roughness={0.85} />
      </mesh>
      <mesh geometry={lines.top}>
        <meshStandardMaterial color="#120d0b" roughness={0.6} />
      </mesh>
      <mesh geometry={lines.bottom}>
        <meshStandardMaterial color="#9a6a54" roughness={0.8} />
      </mesh>
    </group>
  );
}

function Nose({ colors }: { colors: Palette }) {
  return (
    <group>
      <mesh position={[0, 0.163, 0.1115]} rotation={[-0.28, 0, 0]} scale={[0.0125, 0.031, 0.0112]} castShadow>
        <sphereGeometry args={[1, 24, 18]} />
        <meshStandardMaterial color={colors.skin} roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.132, 0.126]} scale={[0.0165, 0.0145, 0.0155]} castShadow>
        <sphereGeometry args={[1, 24, 18]} />
        <meshStandardMaterial color="#cf9a78" roughness={0.68} />
      </mesh>
      {([-1, 1] as const).map((side) => (
        <group key={side}>
          <mesh position={[side * 0.0185, 0.124, 0.111]} scale={[0.0105, 0.0095, 0.0105]} castShadow>
            <sphereGeometry args={[1, 16, 12]} />
            <meshStandardMaterial color={colors.skin} roughness={0.72} />
          </mesh>
          <mesh position={[side * 0.0095, 0.1175, 0.1255]} scale={[0.0042, 0.0017, 0.0055]}>
            <sphereGeometry args={[1, 12, 8]} />
            <meshStandardMaterial color="#3d241d" roughness={0.9} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Head() {
  const colors = useMemo(palette, []);
  const parts = useMemo(() => createFaceParts(colors), [colors]);
  const eyeZ = useMemo(() => faceZ(0.047, 0.22) - 0.0125, []);
  return (
    <group position={[0, 1.38, 0]} rotation={[0.015, -0.16, 0.015]} scale={[0.92, 0.92, 0.92]}>
      <mesh geometry={parts.skin} castShadow receiveShadow>
        <meshStandardMaterial vertexColors roughness={0.74} />
      </mesh>
      <mesh geometry={parts.hair} castShadow>
        <meshStandardMaterial color={colors.hair} roughness={0.55} metalness={0.04} />
      </mesh>
      <mesh geometry={parts.strands}>
        <meshStandardMaterial color="#2a2d2a" roughness={0.5} metalness={0.06} />
      </mesh>
      <mesh geometry={parts.part}>
        <meshStandardMaterial color="#8a6450" roughness={0.8} />
      </mesh>
      <Eye side={-1} z={eyeZ} colors={colors} />
      <Eye side={1} z={eyeZ} colors={colors} />
      {parts.brows.map(({ side, ribbon, hairs }) => (
        <group key={side}>
          <mesh geometry={ribbon}>
            <meshStandardMaterial color={colors.hair} roughness={0.85} side={THREE.DoubleSide} />
          </mesh>
          <mesh geometry={hairs}>
            <meshStandardMaterial color="#1f2220" roughness={0.8} />
          </mesh>
        </group>
      ))}
      <Nose colors={colors} />
      <mesh geometry={parts.upperLip}>
        <meshStandardMaterial color={colors.lipUpper} roughness={0.6} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={parts.lowerLip}>
        <meshStandardMaterial color={colors.lipLower} roughness={0.5} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={parts.mouth}>
        <meshStandardMaterial color={colors.lip} roughness={0.8} />
      </mesh>
      <mesh geometry={parts.mustache}>
        <meshStandardMaterial color={colors.hair} roughness={0.85} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={parts.mustacheHairs}>
        <meshStandardMaterial color="#1f2220" roughness={0.8} />
      </mesh>
      <mesh position={[0, -0.064, -0.004]} castShadow>
        <capsuleGeometry args={[0.038, 0.058, 5, 12]} />
        <meshStandardMaterial color={colors.skin} roughness={0.78} />
      </mesh>
      <Ear side={-1} colors={colors} />
      <Ear side={1} colors={colors} />
    </group>
  );
}

function Coat() {
  const colors = palette();
  const coat = useMemo(createCoat, []);
  const leftLapel = useMemo(() => createLapel(-1), []);
  const rightLapel = useMemo(() => createLapel(1), []);
  const waistcoat = useMemo(createWaistcoat, []);
  const cravat = useMemo(createCravat, []);
  const buttons = [-0.066, 0.066].flatMap((x) =>
    [0.52, 0.39, 0.26].map((y) => ({ x, y })),
  );
  return (
    <group position={[0, 0.635, 0]} scale={[1, 0.92, 1]}>
      <mesh geometry={coat} scale={[1.02, 1, 0.66]} castShadow>
        <meshStandardMaterial color={colors.coat} roughness={0.84} metalness={0.02} />
      </mesh>
      <mesh position={[0, 0.75, 0.005]} castShadow>
        <cylinderGeometry args={[0.051, 0.058, 0.15, 20]} />
        <meshStandardMaterial color={colors.shirt} roughness={0.72} />
      </mesh>
      <mesh position={[0, 0.7, 0.078]} rotation={[0, 0, 0.04]} castShadow>
        <boxGeometry args={[0.072, 0.045, 0.018]} />
        <meshStandardMaterial color={colors.cravat} roughness={0.62} />
      </mesh>
      <mesh geometry={cravat} rotation={[0.06, 0, 0]} castShadow>
        <meshStandardMaterial color={colors.cravat} roughness={0.62} />
      </mesh>
      <mesh geometry={waistcoat} castShadow>
        <meshStandardMaterial color={colors.vest} roughness={0.88} />
      </mesh>
      <mesh geometry={leftLapel} castShadow>
        <meshStandardMaterial color="#343633" roughness={0.62} metalness={0.03} />
      </mesh>
      <mesh geometry={rightLapel} castShadow>
        <meshStandardMaterial color="#343633" roughness={0.62} metalness={0.03} />
      </mesh>
      {buttons.map((button) => (
        <mesh key={`${button.x}-${button.y}`} position={[button.x, button.y, 0.1]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.011, 0.011, 0.01, 14]} />
          <meshStandardMaterial color="#181a18" metalness={0.08} roughness={0.6} />
        </mesh>
      ))}
      <mesh position={[-0.126, 0.34, 0.072]}>
        <boxGeometry args={[0.004, 0.28, 0.004]} />
        <meshStandardMaterial color="#41433f" roughness={0.9} />
      </mesh>
      <mesh position={[0.126, 0.34, 0.072]}>
        <boxGeometry args={[0.004, 0.28, 0.004]} />
        <meshStandardMaterial color="#41433f" roughness={0.9} />
      </mesh>
    </group>
  );
}

function Hand({ side, colors }: { side: 1 | -1; colors: Palette }) {
  return (
    <group rotation={[0.08, 0, side * -0.08]}>
      <mesh castShadow>
        <capsuleGeometry args={[0.026, 0.043, 5, 10]} />
        <meshStandardMaterial color={colors.skin} roughness={0.78} />
      </mesh>
      {[-0.018, -0.006, 0.006, 0.018].map((x, index) => (
        <mesh key={x} position={[x, -0.049 - (index === 0 || index === 3 ? 0.004 : 0), 0.002]} castShadow>
          <capsuleGeometry args={[0.0065, index === 0 || index === 3 ? 0.024 : 0.031, 4, 8]} />
          <meshStandardMaterial color={colors.skin} roughness={0.8} />
        </mesh>
      ))}
      <mesh position={[side * 0.035, -0.004, 0.01]} rotation={[0, 0, side * -0.62]} castShadow>
        <capsuleGeometry args={[0.008, 0.023, 4, 8]} />
        <meshStandardMaterial color={colors.skin} roughness={0.8} />
      </mesh>
    </group>
  );
}

function Arm({ side }: { side: 1 | -1 }) {
  const colors = palette();
  const sleeve = useMemo(() => createSleeve(side), [side]);
  return (
    <group>
      <mesh geometry={sleeve} castShadow>
        <meshStandardMaterial color={colors.coat} roughness={0.82} />
      </mesh>
      <mesh position={[side * 0.17, 0.735, 0.06]} rotation={[0.12, 0, side * -0.06]} castShadow>
        <cylinderGeometry args={[0.039, 0.041, 0.032, 20]} />
        <meshStandardMaterial color={colors.shirt} roughness={0.78} />
      </mesh>
      <group position={[side * 0.17, 0.665, 0.065]}>
        <Hand side={side} colors={colors} />
      </group>
    </group>
  );
}

function Shoe({ colors }: { colors: Palette }) {
  return (
    <group position={[0, 0.07, 0.03]}>
      <mesh position={[0, 0.012, 0.01]} castShadow>
        <boxGeometry args={[0.068, 0.022, 0.155]} />
        <meshStandardMaterial color={colors.shoe} metalness={0.18} />
      </mesh>
      <mesh position={[0, 0.038, -0.005]} castShadow>
        <boxGeometry args={[0.062, 0.032, 0.11]} />
        <meshStandardMaterial color={colors.shoe} metalness={0.22} />
      </mesh>
      <mesh position={[0, 0.04, 0.055]} scale={[1, 0.65, 1.15]} castShadow>
        <sphereGeometry args={[0.032, 14, 10]} />
        <meshStandardMaterial color={colors.shoe} metalness={0.25} />
      </mesh>
      <mesh position={[0, 0.02, -0.062]} castShadow>
        <boxGeometry args={[0.06, 0.03, 0.035]} />
        <meshStandardMaterial color={colors.shoe} metalness={0.15} />
      </mesh>
    </group>
  );
}

function Leg({ side }: { side: 1 | -1 }) {
  const colors = palette();
  return (
    <group position={[side * 0.078, 0.12, 0]} rotation={[0, 0, side * 0.012]}>
      <mesh position={[0, 0.35, 0.01]} castShadow>
        <capsuleGeometry args={[0.047, 0.43, 8, 14]} />
        <meshStandardMaterial color={colors.trouser} roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.34, 0.055]}>
        <boxGeometry args={[0.004, 0.34, 0.004]} />
        <meshStandardMaterial color={colors.stripe} roughness={0.88} />
      </mesh>
      <Shoe colors={colors} />
    </group>
  );
}

function Gallows() {
  const wood = "#6b5344";
  const ropeStrands = useMemo(
    () => [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map(createRopeStrand),
    [],
  );
  return (
    <group>
      <mesh position={[0, 0.03, 0]} receiveShadow>
        <boxGeometry args={[1.45, 0.06, 0.34]} />
        <meshStandardMaterial color={wood} />
      </mesh>
      <mesh position={[-0.58, 1.02, 0]} castShadow>
        <boxGeometry args={[0.08, 1.98, 0.08]} />
        <meshStandardMaterial color={wood} />
      </mesh>
      <mesh position={[-0.2, 1.98, 0]} castShadow>
        <boxGeometry args={[0.88, 0.07, 0.07]} />
        <meshStandardMaterial color={wood} />
      </mesh>
      <mesh position={[-0.4, 1.68, 0]} rotation={[0, 0, 0.7]} castShadow>
        <boxGeometry args={[0.46, 0.045, 0.045]} />
        <meshStandardMaterial color="#5c4638" />
      </mesh>
      <mesh position={[0, 1.7, -0.105]} castShadow>
        <cylinderGeometry args={[0.008, 0.008, 0.56, 10]} />
        <meshStandardMaterial color="#846b50" roughness={0.9} />
      </mesh>
      {ropeStrands.map((geometry, index) => (
        <mesh key={index} geometry={geometry} castShadow>
          <meshStandardMaterial color={index === 1 ? "#9a7d5a" : "#705a43"} roughness={0.94} />
        </mesh>
      ))}
      <mesh position={[0, 1.395, -0.035]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[0.052, 0.008, 10, 28]} />
        <meshStandardMaterial color="#846b50" roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.425, -0.075]} castShadow>
        <sphereGeometry args={[0.012, 14, 10]} />
        <meshStandardMaterial color="#745c43" roughness={0.92} />
      </mesh>
    </group>
  );
}

function Rizal({
  mistakes,
  playing,
  reduced,
}: {
  mistakes: number;
  playing: boolean;
  reduced: boolean;
}) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const group = ref.current;
    if (!group) return;
    if (!playing || reduced) {
      group.rotation.z = 0;
      group.position.x = 0;
      group.position.y = 0;
      return;
    }
    const time = clock.elapsedTime;
    const pivotHeight = 1.4;
    const angle = Math.sin(time * 0.55) * 0.018;
    group.rotation.z = angle;
    group.position.x = Math.sin(angle) * pivotHeight;
    group.position.y = pivotHeight - Math.cos(angle) * pivotHeight + Math.sin(time * 1.25) * 0.004;
  });
  return (
    <group ref={ref}>
      {mistakes > 0 ? <Head /> : null}
      {mistakes > 1 ? <Coat /> : null}
      {mistakes > 2 ? <Arm side={-1} /> : null}
      {mistakes > 3 ? <Arm side={1} /> : null}
      {mistakes > 4 ? <Leg side={-1} /> : null}
      {mistakes > 5 ? <Leg side={1} /> : null}
    </group>
  );
}

export function RizalStage({ mistakes, playing }: { mistakes: number; playing: boolean }) {
  const reduced = useReducedMotion();
  return (
    <div className="absolute inset-0">
      <SceneBoundary>
        <Canvas
          className="h-full w-full"
          dpr={[1, 2]}
          camera={{ position: [0.04, 1.02, 3.35], fov: 34, near: 0.08, far: 20 }}
          gl={{ alpha: true, antialias: true, preserveDrawingBuffer: true }}
          onCreated={({ gl, camera }) => {
            gl.setClearColor(0x000000, 0);
            camera.lookAt(0.0, 1.0, 0);
          }}
        >
          <ambientLight intensity={0.82} />
          <directionalLight position={[0.8, 2.4, 3.2]} intensity={2.8} color="#fff6e8" />
          <directionalLight position={[-1.6, 1.4, 2.2]} intensity={0.7} color="#d5e4f4" />
          <Gallows />
          <Rizal mistakes={mistakes} playing={playing} reduced={reduced} />
        </Canvas>
      </SceneBoundary>
    </div>
  );
}