"use client";

import { Canvas } from "@react-three/fiber";
import { Component, useMemo, type ReactNode } from "react";
import * as THREE from "three";
import { isHanged } from "@/lib/game";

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

function skinColor(hanged: boolean) {
  return hanged ? "#d48980" : "#c49672";
}

function suitColor(hanged: boolean) {
  return hanged ? "#6a3030" : "#161616";
}

function hairColor(hanged: boolean) {
  return hanged ? "#4a2c2a" : "#1a120e";
}

function useHeadGeometry() {
  return useMemo(() => {
    const points = [
      [0.002, 0.13],
      [0.05, 0.125],
      [0.086, 0.1],
      [0.1, 0.055],
      [0.098, 0.012],
      [0.09, -0.03],
      [0.086, -0.062],
      [0.078, -0.092],
      [0.058, -0.112],
      [0.03, -0.12],
      [0.002, -0.122],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    return new THREE.LatheGeometry(points, 36);
  }, []);
}

function useNoseGeometry() {
  return useMemo(() => {
    const points = [
      new THREE.Vector2(0.002, 0.045),
      new THREE.Vector2(0.012, 0.032),
      new THREE.Vector2(0.015, 0.01),
      new THREE.Vector2(0.022, -0.008),
      new THREE.Vector2(0.014, -0.02),
      new THREE.Vector2(0.002, -0.026),
    ];
    return new THREE.LatheGeometry(points, 14);
  }, []);
}

function useMustacheGeometry() {
  return useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0.002, 0);
    shape.bezierCurveTo(0.016, 0.012, 0.036, 0.012, 0.052, 0.001);
    shape.bezierCurveTo(0.06, -0.008, 0.05, -0.018, 0.034, -0.012);
    shape.bezierCurveTo(0.02, -0.022, 0.008, -0.012, 0.002, -0.006);
    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth: 0.014,
      bevelEnabled: true,
      bevelThickness: 0.003,
      bevelSize: 0.003,
      bevelSegments: 2,
      curveSegments: 10,
    });
    geometry.translate(0, 0, -0.007);
    return geometry;
  }, []);
}

function useHairGeometry() {
  return useMemo(() => {
    const points = [
      new THREE.Vector2(0.002, 0.09),
      new THREE.Vector2(0.07, 0.078),
      new THREE.Vector2(0.112, 0.02),
      new THREE.Vector2(0.108, -0.04),
      new THREE.Vector2(0.07, -0.07),
      new THREE.Vector2(0.002, -0.074),
    ];
    return new THREE.LatheGeometry(points, 28, 0.55, Math.PI * 1.45);
  }, []);
}

function Eye({ x, hanged }: { x: number; hanged: boolean }) {
  return (
    <group position={[x, 0.018, 0.078]}>
      <mesh>
        <sphereGeometry args={[0.02, 18, 14]} />
        <meshStandardMaterial color={hanged ? "#f0d2cc" : "#f6f3ec"} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0, 0.012]}>
        <sphereGeometry args={[0.01, 14, 12]} />
        <meshStandardMaterial color={hanged ? "#5a3028" : "#3a2416"} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0, 0.02]}>
        <sphereGeometry args={[0.005, 10, 8]} />
        <meshStandardMaterial color="#0c0a09" roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.012, 0.006]} rotation={[0.4, 0, 0]}>
        <boxGeometry args={[0.036, 0.012, 0.016]} />
        <meshStandardMaterial color={skinColor(hanged)} roughness={0.62} />
      </mesh>
    </group>
  );
}

function Ear({ x, hanged }: { x: number; hanged: boolean }) {
  const skin = skinColor(hanged);
  return (
    <group position={[x, -0.01, 0]} rotation={[0, x > 0 ? -0.4 : 0.4, 0]}>
      <mesh>
        <torusGeometry args={[0.02, 0.006, 8, 16, Math.PI * 1.7]} />
        <meshStandardMaterial color={skin} roughness={0.6} />
      </mesh>
      <mesh position={[0, -0.02, 0.004]}>
        <sphereGeometry args={[0.01, 10, 8]} />
        <meshStandardMaterial color={skin} roughness={0.65} />
      </mesh>
    </group>
  );
}

function Head({ hanged }: { hanged: boolean }) {
  const skull = useHeadGeometry();
  const nose = useNoseGeometry();
  const mustache = useMustacheGeometry();
  const hair = useHairGeometry();
  const skin = skinColor(hanged);
  const hairTone = hairColor(hanged);
  return (
    <group position={[0, 1.5, 0]}>
      <mesh geometry={skull} scale={[0.96, 1.04, 0.86]} castShadow>
        <meshStandardMaterial color={skin} roughness={0.58} />
      </mesh>
      <mesh geometry={nose} position={[0, -0.012, 0.078]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <meshStandardMaterial color={skin} roughness={0.55} />
      </mesh>
      <mesh position={[-0.014, -0.04, 0.1]}>
        <sphereGeometry args={[0.008, 10, 8]} />
        <meshStandardMaterial color={hanged ? "#a86a64" : "#b18472"} roughness={0.7} />
      </mesh>
      <mesh position={[0.014, -0.04, 0.1]}>
        <sphereGeometry args={[0.008, 10, 8]} />
        <meshStandardMaterial color={hanged ? "#a86a64" : "#b18472"} roughness={0.7} />
      </mesh>
      <Eye x={-0.034} hanged={hanged} />
      <Eye x={0.034} hanged={hanged} />
      <mesh position={[-0.034, 0.048, 0.082]} rotation={[0.15, 0, 0.25]}>
        <boxGeometry args={[0.04, 0.008, 0.01]} />
        <meshStandardMaterial color={hairTone} roughness={0.7} />
      </mesh>
      <mesh position={[0.034, 0.048, 0.082]} rotation={[0.15, 0, -0.25]}>
        <boxGeometry args={[0.04, 0.008, 0.01]} />
        <meshStandardMaterial color={hairTone} roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.03, 0.09]} rotation={[0.2, 0, 0]}>
        <boxGeometry args={[0.09, 0.012, 0.012]} />
        <meshStandardMaterial color={skin} roughness={0.6} />
      </mesh>
      <mesh position={[0, -0.048, 0.086]} rotation={[0.25, 0, 0]}>
        <boxGeometry args={[0.042, 0.01, 0.014]} />
        <meshStandardMaterial color={hanged ? "#b86460" : "#a86d66"} roughness={0.5} />
      </mesh>
      <mesh position={[0, -0.06, 0.082]}>
        <boxGeometry args={[0.038, 0.012, 0.014]} />
        <meshStandardMaterial color={hanged ? "#c4706c" : "#c4847a"} roughness={0.48} />
      </mesh>
      <mesh geometry={mustache} position={[-0.004, -0.04, 0.09]} castShadow>
        <meshStandardMaterial color={hairTone} roughness={0.72} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={mustache} position={[0.004, -0.04, 0.09]} scale={[-1, 1, 1]} castShadow>
        <meshStandardMaterial color={hairTone} roughness={0.72} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={hair} position={[0.01, 0.03, -0.01]} rotation={[0.15, 0.2, 0]} castShadow>
        <meshStandardMaterial color={hairTone} roughness={0.78} />
      </mesh>
      <mesh position={[-0.03, 0.07, 0.02]} rotation={[0.4, 0.5, 0.35]} scale={[1, 0.45, 0.7]} castShadow>
        <sphereGeometry args={[0.09, 20, 14]} />
        <meshStandardMaterial color={hairTone} roughness={0.75} />
      </mesh>
      <mesh position={[0.04, 0.095, 0.015]} rotation={[0.5, -0.2, -0.7]}>
        <boxGeometry args={[0.012, 0.018, 0.09]} />
        <meshStandardMaterial color={hanged ? "#6a403c" : "#2c241e"} roughness={0.6} />
      </mesh>
      <mesh position={[-0.078, -0.02, 0.02]}>
        <boxGeometry args={[0.018, 0.05, 0.028]} />
        <meshStandardMaterial color={hairTone} roughness={0.75} />
      </mesh>
      <mesh position={[0.078, -0.02, 0.02]}>
        <boxGeometry args={[0.018, 0.05, 0.028]} />
        <meshStandardMaterial color={hairTone} roughness={0.75} />
      </mesh>
      <Ear x={-0.092} hanged={hanged} />
      <Ear x={0.092} hanged={hanged} />
      <mesh position={[0, -0.16, 0]} castShadow>
        <cylinderGeometry args={[0.04, 0.046, 0.1, 16]} />
        <meshStandardMaterial color={skin} roughness={0.6} />
      </mesh>
      <mesh position={[0, -0.08, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.055, 0.008, 8, 18]} />
        <meshStandardMaterial color={hanged ? "#8a4038" : "#5c4636"} roughness={0.85} />
      </mesh>
    </group>
  );
}

function Hand({ hanged, side }: { hanged: boolean; side: 1 | -1 }) {
  const skin = skinColor(hanged);
  return (
    <group position={[0, -0.28, 0.02]}>
      <mesh castShadow>
        <boxGeometry args={[0.07, 0.075, 0.028]} />
        <meshStandardMaterial color={skin} roughness={0.62} />
      </mesh>
      {[-0.024, -0.008, 0.008, 0.024].map((x) => (
        <mesh key={x} position={[x, -0.055, 0.004]} castShadow>
          <boxGeometry args={[0.012, 0.042, 0.014]} />
          <meshStandardMaterial color={skin} roughness={0.62} />
        </mesh>
      ))}
      <mesh position={[side * 0.042, -0.02, 0.01]} rotation={[0, 0, side * -0.6]} castShadow>
        <boxGeometry args={[0.012, 0.036, 0.014]} />
        <meshStandardMaterial color={skin} roughness={0.62} />
      </mesh>
    </group>
  );
}

function Torso({ hanged }: { hanged: boolean }) {
  const suit = suitColor(hanged);
  const shirt = hanged ? "#f0d2cc" : "#f7f4ee";
  return (
    <group position={[0, 1.05, 0]}>
      <mesh position={[0, 0.08, 0]} scale={[1.15, 1, 1]} castShadow>
        <sphereGeometry args={[0.11, 18, 14]} />
        <meshStandardMaterial color={suit} roughness={0.6} />
      </mesh>
      <mesh position={[0, -0.08, 0]} castShadow>
        <cylinderGeometry args={[0.13, 0.16, 0.34, 16]} />
        <meshStandardMaterial color={suit} roughness={0.62} />
      </mesh>
      <mesh position={[-0.1, 0.02, 0.06]} rotation={[0, 0.25, 0]} castShadow>
        <boxGeometry args={[0.1, 0.42, 0.04]} />
        <meshStandardMaterial color={suit} roughness={0.6} />
      </mesh>
      <mesh position={[0.1, 0.02, 0.06]} rotation={[0, -0.25, 0]} castShadow>
        <boxGeometry args={[0.1, 0.42, 0.04]} />
        <meshStandardMaterial color={suit} roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.02, 0.075]} castShadow>
        <boxGeometry args={[0.045, 0.36, 0.012]} />
        <meshStandardMaterial color={shirt} roughness={0.5} />
      </mesh>
      <mesh position={[-0.028, 0.2, 0.08]} rotation={[0.15, 0.4, 0.35]} castShadow>
        <boxGeometry args={[0.05, 0.09, 0.01]} />
        <meshStandardMaterial color={shirt} roughness={0.48} />
      </mesh>
      <mesh position={[0.028, 0.2, 0.08]} rotation={[0.15, -0.4, -0.35]} castShadow>
        <boxGeometry args={[0.05, 0.09, 0.01]} />
        <meshStandardMaterial color={shirt} roughness={0.48} />
      </mesh>
      <mesh position={[-0.055, 0.14, 0.078]} rotation={[0, 0.2, 0.55]} castShadow>
        <boxGeometry args={[0.09, 0.14, 0.012]} />
        <meshStandardMaterial color={suit} roughness={0.55} />
      </mesh>
      <mesh position={[0.055, 0.14, 0.078]} rotation={[0, -0.2, -0.55]} castShadow>
        <boxGeometry args={[0.09, 0.14, 0.012]} />
        <meshStandardMaterial color={suit} roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.05, 0.086]} castShadow>
        <boxGeometry args={[0.02, 0.24, 0.008]} />
        <meshStandardMaterial color={suit} roughness={0.45} />
      </mesh>
    </group>
  );
}

function Arm({ hanged, side }: { hanged: boolean; side: 1 | -1 }) {
  const suit = suitColor(hanged);
  const shirt = hanged ? "#f0d2cc" : "#f7f3ea";
  return (
    <group position={[side * 0.24, 1.22, 0]} rotation={[0.15, 0, side * -0.28]}>
      <mesh position={[0, -0.02, 0]} castShadow>
        <sphereGeometry args={[0.055, 16, 12]} />
        <meshStandardMaterial color={suit} roughness={0.6} />
      </mesh>
      <mesh position={[side * 0.02, -0.14, 0]} castShadow>
        <cylinderGeometry args={[0.045, 0.04, 0.22, 12]} />
        <meshStandardMaterial color={suit} roughness={0.62} />
      </mesh>
      <mesh position={[side * 0.04, -0.3, 0.01]} rotation={[0.1, 0, side * -0.08]} castShadow>
        <cylinderGeometry args={[0.038, 0.034, 0.2, 12]} />
        <meshStandardMaterial color={suit} roughness={0.62} />
      </mesh>
      <mesh position={[side * 0.045, -0.39, 0.015]}>
        <cylinderGeometry args={[0.04, 0.04, 0.03, 12]} />
        <meshStandardMaterial color={shirt} roughness={0.5} />
      </mesh>
      <Hand hanged={hanged} side={side} />
    </group>
  );
}

function Leg({ hanged, side }: { hanged: boolean; side: 1 | -1 }) {
  const suit = suitColor(hanged);
  const shoe = hanged ? "#5c2828" : "#141414";
  return (
    <group position={[side * 0.08, 0.78, 0]}>
      <mesh position={[0, -0.18, 0]} castShadow>
        <cylinderGeometry args={[0.07, 0.06, 0.36, 12]} />
        <meshStandardMaterial color={suit} roughness={0.7} />
      </mesh>
      <mesh position={[0, -0.4, 0.01]} castShadow>
        <cylinderGeometry args={[0.055, 0.048, 0.32, 12]} />
        <meshStandardMaterial color={suit} roughness={0.72} />
      </mesh>
      <mesh position={[0, -0.58, 0.04]} castShadow>
        <boxGeometry args={[0.09, 0.06, 0.18]} />
        <meshStandardMaterial color={shoe} roughness={0.55} />
      </mesh>
    </group>
  );
}

function Gallows() {
  const wood = "#6b5344";
  return (
    <group>
      <mesh position={[0, 0.04, 0]} receiveShadow>
        <boxGeometry args={[1.35, 0.08, 0.28]} />
        <meshStandardMaterial color={wood} roughness={0.9} />
      </mesh>
      <mesh position={[-0.48, 1.12, 0]} castShadow>
        <boxGeometry args={[0.08, 2.16, 0.08]} />
        <meshStandardMaterial color={wood} roughness={0.88} />
      </mesh>
      <mesh position={[-0.12, 2.16, 0]} castShadow>
        <boxGeometry args={[0.82, 0.07, 0.07]} />
        <meshStandardMaterial color={wood} roughness={0.88} />
      </mesh>
      <mesh position={[-0.32, 1.82, 0]} rotation={[0, 0, 0.78]} castShadow>
        <boxGeometry args={[0.5, 0.05, 0.05]} />
        <meshStandardMaterial color="#5c4638" roughness={0.9} />
      </mesh>
      <mesh position={[0.02, 1.9, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 0.52, 8]} />
        <meshStandardMaterial color="#4a3b30" roughness={0.8} />
      </mesh>
    </group>
  );
}

function Rizal({ mistakes }: { mistakes: number }) {
  const hanged = isHanged(mistakes);
  return (
    <group position={[0.05, 0.12, 0]}>
      {mistakes > 0 ? <Head hanged={hanged} /> : null}
      {mistakes > 1 ? <Torso hanged={hanged} /> : null}
      {mistakes > 2 ? <Arm hanged={hanged} side={-1} /> : null}
      {mistakes > 3 ? <Arm hanged={hanged} side={1} /> : null}
      {mistakes > 4 ? <Leg hanged={hanged} side={-1} /> : null}
      {mistakes > 5 ? <Leg hanged={hanged} side={1} /> : null}
    </group>
  );
}

export function RizalStage({ mistakes }: { mistakes: number }) {
  const hanged = isHanged(mistakes);
  return (
    <div className="absolute inset-0">
      <SceneBoundary>
        <Canvas
          className="h-full w-full"
          dpr={[1, 2]}
          camera={{ position: [0.48, 1.12, 3.05], fov: 30, near: 0.05, far: 20 }}
          gl={{ alpha: true, antialias: true }}
          onCreated={({ gl, camera }) => {
            gl.setClearColor(0x000000, 0);
            camera.lookAt(0.02, 1.05, 0);
          }}
        >
          <ambientLight intensity={0.62} />
          <directionalLight position={[1.2, 2.1, 2.2]} intensity={2.2} color="#fff3df" />
          <directionalLight position={[-1.1, 0.7, 1.4]} intensity={0.5} color="#d5e2f2" />
          {hanged ? <pointLight position={[0.2, 1.3, 1.4]} intensity={2.2} color="#ff6d62" distance={4} /> : null}
          <Gallows />
          <Rizal mistakes={mistakes} />
        </Canvas>
      </SceneBoundary>
    </div>
  );
}
