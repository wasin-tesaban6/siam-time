import * as THREE from "three";

/** ช่วงความสูง (เมตร) ที่แนวฟื้นฟูเคลื่อนผ่าน ครอบคลุมยอดนพศูลสูงสุด 50 เมตร */
export const FRONT_MIN = -4;
export const FRONT_MAX = 56;

export const Visibility = { All: 0, BelowFront: 1, AboveFront: -1 } as const;

/** ค่าที่ทุกวัสดุใช้ร่วมกันระหว่างเปลี่ยนช่วงเวลา */
export interface SharedUniforms {
  uFront: { value: number };
}

export interface ModelUniforms extends SharedUniforms {
  uVisibility: { value: number };
}

const VERTEX_HEAD = /* glsl */ `
uniform float uFront;
uniform float uVisibility;
varying vec3 vSitePosition;
`;

// ชิ้นส่วนที่เพิ่งผ่านแนวฟื้นฟูจะลอยอยู่เล็กน้อยแล้วเลื่อนลงเข้าที่
const VERTEX_PLACE = /* glsl */ `
vec4 sitePosition = modelMatrix * vec4(transformed, 1.0);
vSitePosition = sitePosition.xyz;
if (uVisibility > 0.5) sitePosition.y += 1.8 * smoothstep(uFront - 7.0, uFront + 1.0, sitePosition.y);
mvPosition = viewMatrix * sitePosition;
gl_Position = projectionMatrix * mvPosition;
`;

const FRAGMENT_HEAD = /* glsl */ `
uniform float uFront;
uniform float uVisibility;
varying vec3 vSitePosition;
float siteHash(vec3 p) { return fract(sin(dot(p, vec3(12.99, 78.23, 37.72))) * 43758.55); }
float siteNoise(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(siteHash(i), siteHash(i + vec3(1, 0, 0)), f.x), mix(siteHash(i + vec3(0, 1, 0)), siteHash(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(siteHash(i + vec3(0, 0, 1)), siteHash(i + vec3(1, 0, 1)), f.x), mix(siteHash(i + vec3(0, 1, 1)), siteHash(i + vec3(1, 1, 1)), f.x), f.y),
    f.z);
}
`;

const FRAGMENT_CUT = /* glsl */ `
float siteDepth = 100.0;
if (uVisibility != 0.0) {
  float ragged = siteNoise(vSitePosition * 0.55) * 3.2 + siteNoise(vSitePosition * 2.3) * 1.1;
  siteDepth = (uFront - vSitePosition.y - ragged) * uVisibility;
  if (siteDepth < 0.0) discard;
}
`;

// ผิวที่เพิ่งก่อขึ้นเป็นสีปูนดิบก่อน แล้วค่อยเปลี่ยนเป็นวัสดุจริง
const FRAGMENT_MATERIAL = /* glsl */ `
if (uVisibility > 0.5) {
  float raw = 1.0 - smoothstep(0.5, 9.0, siteDepth);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.42, 0.36, 0.29), raw * 0.85);
}
`;

const FRAGMENT_GLOW = /* glsl */ `
if (uVisibility != 0.0) totalEmissiveRadiance += vec3(1.0, 0.62, 0.22) * pow(1.0 - smoothstep(0.0, 0.7, siteDepth), 2.0) * 1.6;
`;

function patch(material: THREE.Material, uniforms: ModelUniforms, lit: boolean) {
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = VERTEX_HEAD + shader.vertexShader.replace("#include <project_vertex>", `#include <project_vertex>\n${VERTEX_PLACE}`);
    shader.fragmentShader =
      FRAGMENT_HEAD + shader.fragmentShader.replace("#include <clipping_planes_fragment>", `#include <clipping_planes_fragment>\n${FRAGMENT_CUT}`);
    if (lit) {
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <color_fragment>", `#include <color_fragment>\n${FRAGMENT_MATERIAL}`)
        .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>\n${FRAGMENT_GLOW}`);
    }
  };
  material.customProgramCacheKey = () => `siam-time-${lit ? "lit" : "depth"}`;
}

/** เตรียมโมเดลของช่วงเวลาหนึ่งให้ซ่อนและเผยตามแนวฟื้นฟูได้ */
export function prepareModel(root: THREE.Object3D, shared: SharedUniforms): ModelUniforms {
  const uniforms: ModelUniforms = { uFront: shared.uFront, uVisibility: { value: Visibility.All } };
  const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  patch(depth, uniforms, false);
  const done = new Set<THREE.Material>();
  root.traverse((node) => {
    if (!(node instanceof THREE.Mesh)) return;
    node.castShadow = node.receiveShadow = true;
    node.customDepthMaterial = depth;
    const material = node.material as THREE.MeshStandardMaterial;
    if (done.has(material)) return;
    done.add(material);
    patch(material, uniforms, true);
    if (material.metalness > 0.5) {
      material.metalness = 0.82;
      material.envMapIntensity = 2.1;
    }
    if (material.map) material.map.anisotropy = 8;
  });
  return uniforms;
}

export function prepareSite(root: THREE.Object3D) {
  root.traverse((node) => {
    if (!(node instanceof THREE.Mesh)) return;
    const material = node.material as THREE.MeshStandardMaterial;
    node.receiveShadow = true;
    node.castShadow = material.name === "leaves" || material.name === "bark";
    if (material.name === "leaves") {
      material.side = THREE.DoubleSide;
      material.alphaTest = 0.5;
    }
    if (material.map) material.map.anisotropy = 8;
  });
}

export function disposeModel(root: THREE.Object3D) {
  root.traverse((node) => {
    if (!(node instanceof THREE.Mesh)) return;
    node.geometry.dispose();
    node.customDepthMaterial?.dispose();
    for (const material of [node.material].flat() as THREE.MeshStandardMaterial[]) {
      material.map?.dispose();
      material.normalMap?.dispose();
      material.dispose();
    }
  });
}
