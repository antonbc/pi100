"use client";

import { ContactShadows } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { Component, useEffect, useMemo, useRef, type ReactNode } from "react";
import * as THREE from "three";
import { screens } from "@/content/game";
import { makeCorrugated, makeDirt, makeSign, makeWood } from "@/components/scene/textures";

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

function useStreetMaps() {
  const maps = useMemo(() => {
    const dirt = makeDirt();
    const roof = makeCorrugated();
    dirt.repeat.set(6, 5);
    roof.repeat.set(3, 6);
    return {
      wood: makeWood(4),
      woodDark: makeWood(19),
      roof,
      dirt,
      sign: makeSign(),
    };
  }, []);

  useEffect(() => {
    return () => {
      maps.wood.dispose();
      maps.woodDark.dispose();
      maps.roof.dispose();
      maps.dirt.dispose();
      maps.sign.dispose();
    };
  }, [maps]);

  return maps;
}

function Cloth({
  position,
  color,
  phase,
}: {
  position: [number, number, number];
  color: string;
  phase: number;
}) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    const mesh = ref.current;
    if (!mesh) return;
    const t = clock.elapsedTime;
    mesh.rotation.z = Math.sin(t * 1.15 + phase) * 0.12;
    mesh.position.y = position[1] + Math.sin(t * 1.4 + phase) * 0.025;
  });
  return (
    <mesh ref={ref} position={position} castShadow>
      <planeGeometry args={[0.34, 0.46]} />
      <meshStandardMaterial color={color} roughness={0.92} side={THREE.DoubleSide} />
    </mesh>
  );
}

function Railing({ width, y, z }: { width: number; y: number; z: number }) {
  const posts = 7;
  return (
    <group position={[0, y, z]}>
      <mesh position={[0, 0.42, 0]}>
        <boxGeometry args={[width, 0.05, 0.05]} />
        <meshStandardMaterial color="#5c4636" roughness={0.86} />
      </mesh>
      {Array.from({ length: posts }, (_, index) => (
        <mesh key={index} position={[-width / 2 + (width / (posts - 1)) * index, 0.2, 0]}>
          <boxGeometry args={[0.04, 0.42, 0.04]} />
          <meshStandardMaterial color="#6a5342" roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
}

function House({
  position,
  width,
  depth,
  height,
  map,
  roofMap,
  tint,
}: {
  position: [number, number, number];
  width: number;
  depth: number;
  height: number;
  map: THREE.Texture;
  roofMap: THREE.Texture;
  tint: string;
}) {
  const floors = height * 0.46;
  return (
    <group position={position}>
      <mesh position={[0, height / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, height, depth]} />
        <meshStandardMaterial map={map} color={tint} roughness={0.92} />
      </mesh>
      <mesh position={[0, 0.18, depth / 2 + 0.01]}>
        <boxGeometry args={[width * 0.96, 0.36, 0.04]} />
        <meshStandardMaterial color="#5d6a45" roughness={1} />
      </mesh>
      <mesh position={[0, floors, depth / 2 + 0.18]} receiveShadow>
        <boxGeometry args={[width * 0.92, 0.08, 0.7]} />
        <meshStandardMaterial map={map} color="#b89a78" roughness={0.9} />
      </mesh>
      <Railing width={width * 0.9} y={floors} z={depth / 2 + 0.46} />
      <mesh position={[0, height + 0.16, 0]} rotation={[0.12, 0, 0]} castShadow>
        <boxGeometry args={[width + 0.35, 0.08, depth + 0.7]} />
        <meshStandardMaterial map={map} color={tint} roughness={0.8} />
      </mesh>
      <mesh position={[0, height + 0.28, -0.05]} rotation={[0.18, 0, 0]} castShadow>
        <boxGeometry args={[width + 0.5, 0.06, depth + 0.85]} />
        <meshStandardMaterial map={roofMap} color="#c7b8a6" metalness={0.35} roughness={0.55} />
      </mesh>
      {[-0.7, 0.15, 0.85].map((x) => (
        <mesh key={x} position={[width * x * 0.38, floors + 0.55, depth / 2 + 0.02]}>
          <boxGeometry args={[0.46, 0.62, 0.06]} />
          <meshStandardMaterial color="#2a241e" roughness={0.7} />
        </mesh>
      ))}
      <mesh position={[width * -0.22, 0.85, depth / 2 + 0.03]} castShadow>
        <boxGeometry args={[0.58, 1.35, 0.06]} />
        <meshStandardMaterial color="#3a3128" roughness={0.8} />
      </mesh>
      <mesh position={[width * 0.28, 0.95, depth / 2 + 0.03]}>
        <boxGeometry args={[0.55, 0.7, 0.05]} />
        <meshStandardMaterial color="#241e19" roughness={0.6} />
      </mesh>
    </group>
  );
}

function Stairs({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {Array.from({ length: 12 }, (_, step) => (
        <mesh key={step} position={[0, 0.1 + step * 0.16, -step * 0.24]} castShadow receiveShadow>
          <boxGeometry args={[0.78, 0.08, 0.32]} />
          <meshStandardMaterial color={step % 2 ? "#6d5544" : "#7b624e"} roughness={0.94} />
        </mesh>
      ))}
      <mesh position={[-0.42, 1.05, -1.3]} rotation={[0.58, 0, 0]}>
        <boxGeometry args={[0.04, 0.04, 2.9]} />
        <meshStandardMaterial color="#5a4536" roughness={0.9} />
      </mesh>
    </group>
  );
}

function Kiosk({ position, sign }: { position: [number, number, number]; sign: THREE.Texture }) {
  const goods = ["#d8c56a", "#6fa06a", "#efe6d4", "#c98455", "#7f93a8", "#e7d7a2"];
  return (
    <group position={position}>
      <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.7, 1.44, 0.85]} />
        <meshStandardMaterial color="#7a3e34" roughness={0.78} />
      </mesh>
      <mesh position={[0, 1.15, 0.44]}>
        <boxGeometry args={[1.45, 0.7, 0.04]} />
        <meshStandardMaterial color="#1d1916" roughness={0.5} />
      </mesh>
      {goods.map((color, index) => (
        <mesh key={color} position={[-0.55 + (index % 3) * 0.38, 0.55 + Math.floor(index / 3) * 0.28, 0.46]} castShadow>
          <boxGeometry args={[0.28, 0.2, 0.16]} />
          <meshStandardMaterial color={color} roughness={0.7} />
        </mesh>
      ))}
      <mesh position={[0, 1.58, 0.15]} rotation={[0.35, 0, 0]} castShadow>
        <boxGeometry args={[1.95, 0.05, 0.85]} />
        <meshStandardMaterial color="#9a8d80" metalness={0.4} roughness={0.48} />
      </mesh>
      <mesh position={[0, 1.95, 0.2]}>
        <planeGeometry args={[1.55, 0.48]} />
        <meshStandardMaterial map={sign} roughness={0.7} />
      </mesh>
    </group>
  );
}

function Pole({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 3.1, 0]} castShadow>
        <cylinderGeometry args={[0.07, 0.1, 6.2, 8]} />
        <meshStandardMaterial color="#6a5a48" roughness={0.85} />
      </mesh>
      <mesh position={[0.15, 5.55, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.035, 0.035, 1.7, 6]} />
        <meshStandardMaterial color="#5c4d3e" roughness={0.8} />
      </mesh>
    </group>
  );
}

const WIRES: [number, number, number][][] = [
  [
    [4.5, 5.7, 2.4],
    [2.2, 5.15, 1.2],
    [-0.4, 5.35, 0.4],
    [-3.2, 4.9, -0.2],
  ],
  [
    [4.7, 5.45, 2.5],
    [1.4, 4.85, 1.6],
    [-1.6, 5.05, 0.6],
    [-4.4, 4.6, 0.1],
  ],
];

function Wire({ points }: { points: [number, number, number][] }) {
  const geometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(points.map((point) => new THREE.Vector3(...point)));
    return new THREE.TubeGeometry(curve, 24, 0.012, 5, false);
  }, [points]);
  return (
    <mesh geometry={geometry}>
      <meshStandardMaterial color="#2c2926" metalness={0.25} roughness={0.45} />
    </mesh>
  );
}

function Street() {
  const maps = useStreetMaps();

  return (
    <>
      <color attach="background" args={["#8eb4d6"]} />
      <fog attach="fog" args={["#d2c0a2", 11, 30]} />
      <hemisphereLight args={["#ffe4c2", "#8b6846", 0.72]} />
      <directionalLight
        position={[7, 11, 6]}
        intensity={2.35}
        color="#fff0d4"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-far={28}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
      />
      <directionalLight position={[-4, 3, 2]} intensity={0.35} color="#d5e4f5" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 1]} receiveShadow>
        <planeGeometry args={[36, 28]} />
        <meshStandardMaterial map={maps.dirt} color="#e0c59a" roughness={1} />
      </mesh>
      <House position={[-3.1, 0, -0.2]} width={4.1} depth={2.7} height={4.5} map={maps.wood} roofMap={maps.roof} tint="#e4d0b8" />
      <House position={[1.7, 0, -0.55]} width={4.4} depth={2.9} height={4.7} map={maps.woodDark} roofMap={maps.roof} tint="#d9c2a6" />
      <House position={[5.6, 0, -1.4]} width={2.8} depth={2.4} height={3.8} map={maps.wood} roofMap={maps.roof} tint="#cbb396" />
      <Stairs position={[-0.85, 0, 1.55]} />
      <Kiosk position={[0.35, 0, 1.85]} sign={maps.sign} />
      <Pole position={[4.55, 0, 2.35]} />
      {WIRES.map((points) => (
        <Wire key={points[0].join(",")} points={points} />
      ))}
      <group position={[-3.1, 2.55, 1.25]}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.008, 0.008, 2.4, 6]} />
          <meshStandardMaterial color="#4e4034" />
        </mesh>
        <Cloth position={[-0.7, -0.15, 0]} color="#f4f1ea" phase={0.2} />
        <Cloth position={[-0.25, -0.2, 0.02]} color="#8eb7d8" phase={1.1} />
        <Cloth position={[0.22, -0.12, 0]} color="#e7b7c4" phase={2.2} />
        <Cloth position={[0.7, -0.22, 0.02]} color="#efe6cf" phase={0.6} />
      </group>
      <group position={[1.9, 2.7, 1.05]}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.008, 0.008, 2.2, 6]} />
          <meshStandardMaterial color="#4e4034" />
        </mesh>
        <Cloth position={[-0.45, -0.18, 0]} color="#d7e39a" phase={1.7} />
        <Cloth position={[0.15, -0.1, 0]} color="#f7f4ee" phase={0.4} />
        <Cloth position={[0.62, -0.2, 0]} color="#8fbfb0" phase={2.5} />
      </group>
      <mesh position={[-6, 7.5, -8]}>
        <sphereGeometry args={[1.6, 16, 12]} />
        <meshBasicMaterial color="#f7f4ee" transparent opacity={0.85} />
      </mesh>
      <mesh position={[2, 8.2, -10]}>
        <sphereGeometry args={[2.1, 16, 12]} />
        <meshBasicMaterial color="#fffaf2" transparent opacity={0.7} />
      </mesh>
      <ContactShadows position={[0, 0.02, 1.2]} opacity={0.38} scale={22} blur={2.2} far={7} color="#3a2a1c" />
    </>
  );
}

export function StreetBackdrop({ label = screens.backgroundLabel }: { label?: string }) {
  return (
    <div className="pointer-events-none fixed inset-0 z-0" role="img" aria-label={label}>
      <SceneBoundary>
        <Canvas
          className="h-full w-full"
          shadows
          dpr={[1, 1.75]}
          camera={{ position: [0.4, 1.7, 11.5], fov: 48, near: 0.1, far: 60 }}
          gl={{ antialias: true, alpha: false, preserveDrawingBuffer: true }}
          onCreated={({ camera }) => {
            camera.lookAt(0.2, 2.05, 0);
          }}
        >
          <Street />
        </Canvas>
      </SceneBoundary>
      <div className="absolute inset-0 bg-[linear-gradient(rgba(12,8,4,0.12),rgba(12,8,4,0.28))]" />
    </div>
  );
}
