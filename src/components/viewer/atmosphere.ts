import * as THREE from "three";

interface Atmosphere {
  zenith: THREE.Color;
  horizon: THREE.Color;
  sun: THREE.Color;
  sunIntensity: number;
  ambient: number;
}

/** แสงกลางวันปัจจุบัน และแสงเช้าอบอุ่นของอดีต */
const present: Atmosphere = {
  zenith: new THREE.Color("#5f8fbd"),
  horizon: new THREE.Color("#c9d6dc"),
  sun: new THREE.Color("#fff3df"),
  sunIntensity: 3.1,
  ambient: 0.75,
};
const past: Atmosphere = {
  zenith: new THREE.Color("#50769f"),
  horizon: new THREE.Color("#ecd2ac"),
  sun: new THREE.Color("#ffd9a0"),
  sunIntensity: 3.6,
  ambient: 0.7,
};

export const SUN_DIRECTION = new THREE.Vector3(0.62, 0.62, 0.48).normalize();

export const skyMaterial = () =>
  new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      uZenith: { value: present.zenith.clone() },
      uHorizon: { value: present.horizon.clone() },
      uSun: { value: present.sun.clone() },
      uSunDirection: { value: SUN_DIRECTION },
    },
    vertexShader: /* glsl */ `
      varying vec3 vDirection;
      void main() {
        vDirection = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uZenith, uHorizon, uSun, uSunDirection;
      varying vec3 vDirection;
      void main() {
        vec3 d = normalize(vDirection);
        vec3 color = mix(uHorizon, uZenith, pow(clamp(d.y * 1.35, 0.0, 1.0), 0.6));
        float s = max(dot(d, uSunDirection), 0.0);
        color += uSun * (0.22 * pow(s, 10.0) + 0.8 * pow(s, 900.0));
        gl_FragColor = vec4(color, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });

export interface AtmosphereTargets {
  sky: THREE.ShaderMaterial;
  fog: THREE.Fog;
  sun: THREE.DirectionalLight;
  scene: THREE.Scene;
}

/** ผสมสภาพแวดล้อม 0 = ปัจจุบัน, 1 = อดีต */
export function applyAtmosphere({ sky, fog, sun, scene }: AtmosphereTargets, t: number) {
  (sky.uniforms.uZenith.value as THREE.Color).lerpColors(present.zenith, past.zenith, t);
  (sky.uniforms.uHorizon.value as THREE.Color).lerpColors(present.horizon, past.horizon, t);
  (sky.uniforms.uSun.value as THREE.Color).lerpColors(present.sun, past.sun, t);
  fog.color.lerpColors(present.horizon, past.horizon, t);
  sun.color.lerpColors(present.sun, past.sun, t);
  sun.intensity = THREE.MathUtils.lerp(present.sunIntensity, past.sunIntensity, t);
  scene.environmentIntensity = THREE.MathUtils.lerp(present.ambient, past.ambient, t);
}
