"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useRef, useEffect, useState } from "react";
import * as THREE from "three";

const ASSEMBLED: [number, number, number][] = [
  [-0.5, -0.5, -0.5], [0.5, -0.5, -0.5],
  [-0.5,  0.5, -0.5], [0.5,  0.5, -0.5],
  [-0.5, -0.5,  0.5], [0.5, -0.5,  0.5],
  [-0.5,  0.5,  0.5], [0.5,  0.5,  0.5],
];

const SPAWN: [number, number, number][] = ASSEMBLED.map(
  ([x, y, z]) => [x * 9, y * 9 + 3, z * 9] as [number, number, number]
);

const DURATION = 3.6;
const STAGGER = 0.06;

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smoothstep = (t: number) => t * t * (3 - 2 * t);
const easeOutBack = (t: number, s = 1.4) =>
  1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2);

function Cube({ index }: { index: number }) {
  const ref = useRef<THREE.Mesh>(null);
  const matRef = useRef<THREE.MeshStandardMaterial>(null);
  const [tx, ty, tz] = ASSEMBLED[index];
  const [fx, fy, fz] = SPAWN[index];
  const delay = index * STAGGER;

  useFrame(({ clock }) => {
    if (!ref.current || !matRef.current) return;
    const t = (clock.getElapsedTime() % DURATION) / DURATION;

    let x = tx, y = ty, z = tz;
    let opacity = 1;
    let scale = 1;

    if (t < 0.5) {
      const lt = clamp01(t / 0.5 - delay);
      const e = easeOutBack(lt);
      x = fx + (tx - fx) * e;
      y = fy + (ty - fy) * e;
      z = fz + (tz - fz) * e;
      scale = clamp01(lt * 1.4);
    } else if (t < 0.62) {
      // hold assembled
    } else if (t < 0.95) {
      const lt = clamp01((t - 0.62) / 0.33);
      const drop = lt * lt;
      y = ty - drop * 7;
      opacity = 1 - smoothstep(clamp01((lt - 0.45) / 0.55));
    } else {
      opacity = 0;
      scale = 0;
    }

    ref.current.position.set(x, y, z);
    ref.current.scale.setScalar(scale);
    matRef.current.opacity = opacity;
    matRef.current.transparent = opacity < 1;
  });

  return (
    <mesh ref={ref} castShadow receiveShadow>
      <boxGeometry args={[0.96, 0.96, 0.96]} />
      <meshStandardMaterial
        ref={matRef}
        color="#4A98FF"
        emissive="#1F4FA8"
        emissiveIntensity={0.35}
        metalness={0.25}
        roughness={0.32}
      />
    </mesh>
  );
}

function Door() {
  const panelRef = useRef<THREE.Group>(null);
  const glowRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (!panelRef.current || !glowRef.current) return;
    const t = (clock.getElapsedTime() % DURATION) / DURATION;

    let rot = 0;
    let glow = 0;
    if (t < 0.5) {
      rot = 0;
      glow = 0;
    } else if (t < 0.65) {
      const lt = (t - 0.5) / 0.15;
      rot = smoothstep(lt) * (Math.PI / 2);
      glow = smoothstep(lt);
    } else if (t < 0.92) {
      rot = Math.PI / 2;
      glow = 1;
    } else {
      const lt = (t - 0.92) / 0.08;
      rot = (1 - smoothstep(lt)) * (Math.PI / 2);
      glow = 1 - smoothstep(lt);
    }

    panelRef.current.rotation.x = -rot;
    (glowRef.current.material as THREE.MeshBasicMaterial).opacity = glow * 0.6;
  });

  return (
    <group position={[0, -1.05, 0]}>
      {/* frame ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <ringGeometry args={[1.05, 1.55, 64]} />
        <meshStandardMaterial color="#1a1a26" metalness={0.5} roughness={0.4} />
      </mesh>
      {/* glow inside the door when open */}
      <mesh ref={glowRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
        <circleGeometry args={[1.0, 64]} />
        <meshBasicMaterial color="#4A98FF" transparent opacity={0} />
      </mesh>
      {/* hinged door, pivots from front edge (z = +1) */}
      <group position={[0, 0, 1]}>
        <group ref={panelRef}>
          <mesh position={[0, 0, -1]} rotation={[-Math.PI / 2, 0, 0]} castShadow>
            <planeGeometry args={[2, 2]} />
            <meshStandardMaterial
              color="#4A98FF"
              emissive="#2A6FD8"
              emissiveIntensity={0.45}
              metalness={0.3}
              roughness={0.4}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      </group>
    </group>
  );
}

function Stage({ children }: { children: React.ReactNode }) {
  // Slight idle rotation for life, kept subtle
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    ref.current.rotation.y = -Math.PI / 4 + Math.sin(clock.getElapsedTime() * 0.3) * 0.05;
  });
  return (
    <group ref={ref} rotation={[-Math.PI / 8, -Math.PI / 4, 0]}>
      {children}
    </group>
  );
}

export function CubeLoader({ onDone }: { onDone?: () => void }) {
  const [hidden, setHidden] = useState(false);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    // One full cycle + small buffer, then fade out the overlay
    const fade = setTimeout(() => setFading(true), DURATION * 1000);
    const done = setTimeout(() => {
      setHidden(true);
      onDone?.();
    }, DURATION * 1000 + 600);
    return () => {
      clearTimeout(fade);
      clearTimeout(done);
    };
  }, [onDone]);

  if (hidden) return null;

  return (
    <div
      className="fixed inset-0 z-[100] grid place-items-center"
      style={{
        background: "var(--bg)",
        opacity: fading ? 0 : 1,
        transition: "opacity 600ms ease-out",
        pointerEvents: fading ? "none" : "auto",
      }}
    >
      <div className="absolute inset-0 opacity-40 pointer-events-none"
        style={{
          background:
            "radial-gradient(circle at 50% 55%, rgba(74,152,255,0.15), transparent 55%)",
        }}
      />
      <div className="w-[320px] h-[360px]">
        <Canvas
          shadows
          gl={{ antialias: true, alpha: true }}
          dpr={[1, 2]}
          camera={{ position: [0, 0, 8], fov: 30 }}
        >
          <ambientLight intensity={0.45} />
          <directionalLight
            position={[4, 6, 5]}
            intensity={1.4}
            castShadow
            shadow-mapSize-width={1024}
            shadow-mapSize-height={1024}
          />
          <directionalLight position={[-5, -3, -4]} intensity={0.4} color="#B6D8FF" />
          <Stage>
            {Array.from({ length: 8 }).map((_, i) => (
              <Cube key={i} index={i} />
            ))}
            <Door />
          </Stage>
        </Canvas>
      </div>
      <div
        className="absolute bottom-12 left-1/2 -translate-x-1/2 text-xs uppercase tracking-[0.3em]"
        style={{ color: "var(--fg-muted)" }}
      >
        Aryan Jaiswal - AI Freelance
      </div>
    </div>
  );
}
