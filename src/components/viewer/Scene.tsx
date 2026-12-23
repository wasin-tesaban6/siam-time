"use client";

import { OrbitControls } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import gsap from "gsap";
import { useEffect, useImperativeHandle, useMemo, useRef, type Ref } from "react";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { applyAtmosphere, skyMaterial, SUN_DIRECTION, type AtmosphereTargets } from "./atmosphere";
import { FRONT_MIN, Visibility, type ModelUniforms, type SharedUniforms } from "./reconstruction";
import type { Staging } from "./staging";

export interface LoadedState {
  id: string;
  historical: boolean;
  root: THREE.Object3D;
  uniforms: ModelUniforms;
}

export interface SceneHandle {
  resetCamera: () => void;
  zoom: (factor: number) => void;
  orbit: (azimuth: number, polar: number) => void;
}

interface Props {
  ref: Ref<SceneHandle>;
  site: THREE.Object3D;
  states: LoadedState[];
  shared: SharedUniforms;
  staging: Staging;
  /** ช่วงเวลาที่ต้องการแสดง */
  targetId: string;
  /** ช่วงเวลาอดีตที่ใช้เทียบ หรือ null เมื่อไม่ได้เปรียบเทียบ */
  compare: { currentId: string; historicalId: string } | null;
  splitRef: { current: number };
  lite: boolean;
  reducedMotion: boolean;
  onSettled: (id: string) => void;
}

// เดินตามเวลาจริงเสมอ เครื่องช้าจะข้ามเฟรมแทนที่จะยืดเวลา animation ออกไป
gsap.ticker.lagSmoothing(0);

const DUST_COUNT = 700;
const TRAVEL_SECONDS = 6.5;

function createDust({ dust, center }: Staging) {
  const position = new Float32Array(DUST_COUNT * 3);
  const seed = new Float32Array(DUST_COUNT);
  for (let i = 0; i < DUST_COUNT; i++) {
    const radius = dust.radius * Math.sqrt(((i * 0.618034) % 1) + 0.02);
    const angle = i * 2.399963;
    position.set([Math.cos(angle) * radius, 0, Math.sin(angle) * radius], i * 3);
    seed[i] = (i * 0.754877) % 1;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(position, 3));
  geometry.setAttribute("seed", new THREE.BufferAttribute(seed, 1));
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uNarrowAt: { value: dust.narrowAt }, uFront: { value: 0 }, uOpacity: { value: 0 }, uPixelRatio: { value: 1 } },
    vertexShader: /* glsl */ `
      attribute float seed;
      uniform float uFront, uPixelRatio, uNarrowAt;
      varying float vFade;
      void main() {
        float rise = fract(seed * 7.0 + uFront * 0.09);
        float narrow = mix(1.0, 0.30, clamp(uFront / uNarrowAt, 0.0, 1.0));
        vec3 p = vec3(position.x * narrow, max(uFront - 3.0 + rise * 7.0, 0.2), position.z * narrow);
        p.xz += 1.2 * sin(vec2(uFront * 0.6 + seed * 40.0, uFront * 0.5 + seed * 70.0));
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        vFade = (1.0 - rise) * (0.4 + 0.6 * seed);
        gl_PointSize = uPixelRatio * (90.0 + 150.0 * seed) / -mv.z;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uOpacity;
      varying float vFade;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        gl_FragColor = vec4(1.0, 0.80, 0.50, smoothstep(0.5, 0.0, d) * vFade * uOpacity * 0.55);
      }`,
  });
  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;
  points.visible = false;
  points.position.set(center[0], 0, center[1]);
  return points;
}

export function Scene({ ref, site, states, shared, staging, targetId, compare, splitRef, lite, reducedMotion, onSettled }: Props) {
  const { gl, scene, camera, invalidate, setDpr, size } = useThree();
  const controls = useRef<OrbitControlsImpl>(null);
  const shownId = useRef(targetId);
  /** 0 = บรรยากาศปัจจุบัน, 1 = อดีต */
  const era = useRef({ value: states.find((s) => s.id === targetId)?.historical ? 1 : 0 });
  const settled = useRef(onSettled);
  const frames = useRef({ last: 0, sum: 0, count: 0, dpr: 0 });

  const dust = useMemo(() => createDust(staging), [staging]);
  const panLimit = useMemo(() => new THREE.Box3(new THREE.Vector3(...staging.pan[0]), new THREE.Vector3(...staging.pan[1])), [staging]);
  const environment = useMemo(() => {
    const sky = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), skyMaterial());
    const sun = new THREE.DirectionalLight();
    sun.position.copy(SUN_DIRECTION).multiplyScalar(130);
    const [x, z] = staging.center;
    const radius = staging.shadowRadius;
    sun.position.add(new THREE.Vector3(x, 0, z));
    sun.target.position.set(x, 0, z);
    sun.target.updateMatrixWorld();
    sun.castShadow = !lite;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.12;
    Object.assign(sun.shadow.camera, { left: -radius, right: radius, top: radius, bottom: -radius, near: 10, far: 260 });
    return { sky, sun, fog: new THREE.Fog("#c9d6dc", 150, 620) };
  }, [lite, staging]);

  useEffect(() => {
    settled.current = onSettled;
  });

  // แสงสะท้อนรอบทิศสร้างจากท้องฟ้าของฉากเอง ไม่ต้องโหลดไฟล์ HDR
  useEffect(() => {
    const generator = new THREE.PMREMGenerator(gl);
    const surroundings = new THREE.Scene();
    const sky = skyMaterial();
    const floor = new THREE.MeshBasicMaterial({ color: "#4d4a36" });
    const skyMesh = new THREE.Mesh(new THREE.SphereGeometry(50, 24, 12), sky);
    const floorMesh = new THREE.Mesh(new THREE.CircleGeometry(50, 24), floor);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.y = -3;
    surroundings.add(skyMesh, floorMesh);
    const target = generator.fromScene(surroundings, 0.02);
    scene.environment = target.texture;
    scene.fog = environment.fog;
    invalidate();
    return () => {
      scene.environment = null;
      scene.fog = null;
      target.dispose();
      generator.dispose();
      sky.dispose();
      floor.dispose();
      skyMesh.geometry.dispose();
      floorMesh.geometry.dispose();
    };
  }, [gl, scene, environment, invalidate]);

  useEffect(
    () => () => {
      dust.geometry.dispose();
      dust.material.dispose();
      environment.sky.geometry.dispose();
      environment.sky.material.dispose();
      environment.sun.dispose();
    },
    [dust, environment],
  );

  // เตรียม shader และ texture ล่วงหน้าเพื่อไม่ให้กระตุกตอนเริ่มเปลี่ยนช่วงเวลา
  useEffect(() => {
    for (const { root } of states) {
      root.traverse((node) => {
        if (!(node instanceof THREE.Mesh)) return;
        const material = node.material as THREE.MeshStandardMaterial;
        if (material.map) gl.initTexture(material.map);
        if (material.normalMap) gl.initTexture(material.normalMap);
      });
      void gl.compileAsync(root, camera, scene).then(() => invalidate());
    }
  }, [states, gl, camera, scene, invalidate]);

  const frameView = (id: string, duration: number) => {
    const orbit = controls.current;
    if (!orbit) return;
    const historical = states.find((s) => s.id === id)?.historical;
    const view = staging.views?.[id] ?? (historical ? staging.past : staging.present);
    const target = new THREE.Vector3(...view.target);
    const offset = new THREE.Vector3(...view.offset);
    // จอแนวตั้งต้องถอยกล้องเพิ่มเพื่อให้เห็นทั้งองค์
    const distance = offset.length() * Math.max(1, Math.min(1.75, 1.25 / (size.width / size.height)));
    const azimuth = duration ? orbit.getAzimuthalAngle() : Math.atan2(offset.x, offset.z);
    const elevation = Math.asin(offset.y / offset.length());
    const flat = distance * Math.cos(elevation);
    const end = target.clone().add(new THREE.Vector3(Math.sin(azimuth) * flat, distance * Math.sin(elevation), Math.cos(azimuth) * flat));
    gsap.killTweensOf([camera.position, orbit.target]);
    const options = { duration, ease: "power2.inOut", onUpdate: () => invalidate() };
    gsap.to(orbit.target, { x: target.x, y: target.y, z: target.z, ...options });
    gsap.to(camera.position, { x: end.x, y: end.y, z: end.z, ...options });
    invalidate();
  };

  // TIME RECONSTRUCTION: เลื่อนแนวฟื้นฟูจากพื้นถึงยอด หรือย้อนจากยอดลงพื้นเมื่อกลับปัจจุบัน
  useEffect(() => {
    const next = states.find((s) => s.id === targetId);
    if (!next) return;
    const previous = states.find((s) => s.id === shownId.current);
    const settle = () => {
      for (const s of states) {
        s.root.visible = s === next;
        s.uniforms.uVisibility.value = Visibility.All;
      }
      dust.visible = false;
      shownId.current = next.id;
      era.current.value = next.historical ? 1 : 0;
      invalidate();
      settled.current(next.id);
    };
    if (!previous || previous === next || reducedMotion) {
      const changed = previous !== next;
      settle();
      if (changed) frameView(next.id, 0);
      return;
    }

    const rising = next.historical;
    for (const s of states) s.root.visible = s === next || s === previous;
    next.uniforms.uVisibility.value = rising ? Visibility.BelowFront : Visibility.AboveFront;
    previous.uniforms.uVisibility.value = rising ? Visibility.AboveFront : Visibility.BelowFront;
    shared.uFront.value = rising ? FRONT_MIN : staging.frontMax;
    dust.visible = true;
    frameView(next.id, TRAVEL_SECONDS * 0.85);

    const progress = { t: 0 };
    const startEra = era.current.value;
    const tween = gsap.to(progress, {
      t: 1,
      duration: TRAVEL_SECONDS,
      ease: "sine.inOut",
      onUpdate: () => {
        const { t } = progress;
        // ส่วนฐานมีรายละเอียดมากกว่ายอด จึงให้แนวฟื้นฟูผ่านช้ากว่า
        const height = rising ? t ** 1.35 : 1 - (1 - (1 - t) ** 1.35);
        shared.uFront.value = THREE.MathUtils.lerp(FRONT_MIN, staging.frontMax, height);
        era.current.value = THREE.MathUtils.lerp(startEra, rising ? 1 : 0, t);
        dust.material.uniforms.uFront.value = shared.uFront.value;
        dust.material.uniforms.uOpacity.value = Math.sin(t * Math.PI) ** 0.5;
        invalidate();
      },
      onComplete: settle,
    });
    return () => {
      tween.kill();
    };
    // frameView อ่านค่าล่าสุดผ่าน ref และ size จึงไม่ต้องเริ่ม animation ใหม่เมื่อขนาดจอเปลี่ยน
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetId, states]);

  // จัดกล้องครั้งแรก
  useEffect(() => {
    frameView(targetId, 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => invalidate(), [compare, invalidate]);

  useImperativeHandle(ref, () => ({
    resetCamera: () => frameView(targetId, 0),
    zoom: (factor) => {
      const orbit = controls.current;
      if (!orbit) return;
      const offset = camera.position.clone().sub(orbit.target);
      offset.setLength(THREE.MathUtils.clamp(offset.length() * factor, orbit.minDistance, orbit.maxDistance));
      const end = orbit.target.clone().add(offset);
      gsap.to(camera.position, { x: end.x, y: end.y, z: end.z, duration: reducedMotion ? 0 : 0.35, ease: "power2.out", onUpdate: () => invalidate() });
      invalidate();
    },
    orbit: (azimuth, polar) => {
      const orbit = controls.current;
      if (!orbit) return;
      orbit.setAzimuthalAngle(orbit.getAzimuthalAngle() + azimuth);
      orbit.setPolarAngle(THREE.MathUtils.clamp(orbit.getPolarAngle() + polar, orbit.minPolarAngle, orbit.maxPolarAngle));
      invalidate();
    },
  }));

  // วาดภาพเอง เพื่อแบ่งจอเปรียบเทียบสองช่วงเวลาได้
  useFrame(({ gl: renderer, scene: world, camera: eye, size: view }) => {
    const targets: AtmosphereTargets = { sky: environment.sky.material, fog: environment.fog, sun: environment.sun, scene: world };
    dust.material.uniforms.uPixelRatio.value = renderer.getPixelRatio();
    if (compare) {
      const split = Math.round(view.width * splitRef.current);
      renderer.setScissorTest(true);
      for (const side of [
        { id: compare.currentId, x: 0, width: split, t: 0 },
        { id: compare.historicalId, x: split, width: view.width - split, t: 1 },
      ]) {
        if (side.width <= 0) continue;
        for (const s of states) {
          s.root.visible = s.id === side.id;
          s.uniforms.uVisibility.value = Visibility.All;
        }
        applyAtmosphere(targets, side.t);
        renderer.setScissor(side.x, 0, side.width, view.height);
        renderer.render(world, eye);
      }
      renderer.setScissorTest(false);
      for (const s of states) s.root.visible = s.id === shownId.current;
    } else {
      applyAtmosphere(targets, era.current.value);
      renderer.render(world, eye);
    }

    // ลดความละเอียดเมื่อเครื่องวาดไม่ทัน วัดเฉพาะเฟรมที่ต่อเนื่องกัน
    const now = performance.now();
    const f = frames.current;
    const gap = now - f.last;
    f.last = now;
    if (gap > 400) return;
    f.sum += gap;
    f.count += 1;
    if (f.count < 24) return;
    const average = f.sum / f.count;
    f.sum = f.count = 0;
    const ratio = renderer.getPixelRatio();
    if (average > 38 && ratio > 0.75) {
      setDpr(Math.max(0.75, ratio * 0.8));
      if (ratio <= 1 && environment.sun.castShadow) environment.sun.castShadow = false;
    }
  }, 1);

  return (
    <>
      <primitive object={environment.sky} />
      <primitive object={environment.sun} />
      <primitive object={site} />
      {states.map((s) => (
        <primitive key={s.id} object={s.root} />
      ))}
      <primitive object={dust} />
      <OrbitControls
        ref={controls}
        makeDefault
        enableDamping={!reducedMotion}
        dampingFactor={0.08}
        minDistance={staging.distance[0]}
        maxDistance={staging.distance[1]}
        minPolarAngle={0.25}
        maxPolarAngle={1.53}
        onStart={() => gsap.killTweensOf([camera.position, controls.current?.target].filter(Boolean))}
        onChange={() => {
          controls.current?.target.clamp(panLimit.min, panLimit.max);
        }}
      />
    </>
  );
}
