"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import * as THREE from "three";

/*
 * Brasas/poeira quentes sobre o vídeo da Dungeon (specs/design.md §10).
 * Todo o movimento é calculado no vertex shader (sem custo de CPU por partícula);
 * o mouse empurra as partículas próximas.
 */

const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform vec2 uMouse;
  uniform vec2 uBounds;
  uniform float uPixel;
  attribute vec4 aSeed;   // x, y base (0..1), velocidade, fase
  attribute float aSize;
  varying float vAlpha;
  varying float vHeat;

  void main() {
    float h = uBounds.y * 1.25;
    float y = mod(aSeed.y * h + uTime * aSeed.z, h) - h * 0.5;
    float x = (aSeed.x - 0.5) * uBounds.x * 1.1
      + sin(uTime * 0.55 + aSeed.w * 6.2831) * 0.32
      + sin(uTime * 1.9 + aSeed.w * 12.0) * 0.06;
    vec2 p = vec2(x, y);

    vec2 d = p - uMouse;
    float dist = length(d);
    p += normalize(d + 1e-4) * smoothstep(1.5, 0.0, dist) * 0.85;

    float life = (y + h * 0.5) / h;
    vAlpha = smoothstep(0.0, 0.18, life) * (1.0 - smoothstep(0.55, 1.0, life));
    vAlpha *= 0.55 + 0.45 * sin(uTime * (2.0 + aSeed.w * 3.0) + aSeed.w * 40.0);
    vHeat = fract(aSeed.w * 7.13);

    vec4 mv = modelViewMatrix * vec4(p, (aSeed.w - 0.5) * 2.4, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = aSize * uPixel * (5.0 / -mv.z);
  }
`;

const fragmentShader = /* glsl */ `
  varying float vAlpha;
  varying float vHeat;

  void main() {
    float r = length(gl_PointCoord - 0.5);
    float core = pow(smoothstep(0.5, 0.0, r), 2.0);
    vec3 warm = vec3(1.0, 0.52, 0.18);
    vec3 hot = vec3(1.0, 0.86, 0.62);
    vec3 color = mix(warm, hot, vHeat * core);
    gl_FragColor = vec4(color, core * vAlpha * 0.9);
  }
`;

type Pointer = { x: number; y: number } | null;

/** PRNG determinístico (mulberry32): mesma distribuição a cada montagem, sem Math.random no render. */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function Particles({ count, pointer }: { count: number; pointer: React.RefObject<Pointer> }) {
  const material = useRef<THREE.ShaderMaterial>(null);
  const target = useMemo(() => new THREE.Vector2(99, 99), []);

  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const random = mulberry32(1337 + count);
    const seeds = new Float32Array(count * 4);
    const sizes = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      seeds[i * 4] = random();
      seeds[i * 4 + 1] = random();
      seeds[i * 4 + 2] = 0.18 + random() * 0.42;
      seeds[i * 4 + 3] = random();
      // Maioria pequena (poeira), algumas brasas maiores.
      sizes[i] = random() < 0.12 ? 5 + random() * 4 : 1.6 + random() * 2.6;
    }
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 4));
    g.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4);
    return g;
  }, [count]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 37 },
      uMouse: { value: new THREE.Vector2(99, 99) },
      uBounds: { value: new THREE.Vector2(1, 1) },
      uPixel: { value: 1 },
    }),
    [],
  );

  useFrame((state, delta) => {
    const u = material.current?.uniforms;
    if (!u) return;
    const { width, height } = state.viewport;
    u.uTime.value += Math.min(delta, 0.05);
    u.uBounds.value.set(width, height);
    u.uPixel.value = state.gl.getPixelRatio();
    const p = pointer.current;
    if (p) target.set((p.x * width) / 2, (p.y * height) / 2);
    else target.set(99, 99);
    u.uMouse.value.lerp(target, p ? 0.1 : 0.02);
  });

  return (
    <points geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        ref={material}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

export default function Embers({ active, count }: { active: boolean; count: number }) {
  const host = useRef<HTMLDivElement>(null);
  const pointer = useRef<Pointer>(null);
  const [dpr, setDpr] = useState(1.5);

  useEffect(() => {
    const section = host.current?.closest("section");
    if (!section) return;
    const onMove = (e: PointerEvent) => {
      const r = section.getBoundingClientRect();
      pointer.current = { x: ((e.clientX - r.left) / r.width) * 2 - 1, y: -(((e.clientY - r.top) / r.height) * 2 - 1) };
    };
    const onLeave = () => (pointer.current = null);
    section.addEventListener("pointermove", onMove, { passive: true });
    section.addEventListener("pointerleave", onLeave);
    return () => {
      section.removeEventListener("pointermove", onMove);
      section.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div ref={host} style={{ position: "absolute", inset: 0 }}>
      <Canvas
        dpr={dpr}
        frameloop={active ? "always" : "never"}
        gl={{ alpha: true, antialias: false, powerPreference: "low-power" }}
        camera={{ position: [0, 0, 5], fov: 50 }}
        style={{ pointerEvents: "none" }}
        aria-hidden="true"
      >
        <PerformanceMonitor onDecline={() => setDpr(1)} />
        <Particles count={count} pointer={pointer} />
      </Canvas>
    </div>
  );
}
