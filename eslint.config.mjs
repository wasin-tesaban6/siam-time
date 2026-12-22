import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals, ...nextTs,
  {
    // ฉาก Three.js ต้องแก้ไข object โดยตรงใน effect และ frame loop
    files: ["src/components/viewer/Scene.tsx"],
    rules: { "react-hooks/immutability": "off" },
  },
  globalIgnores([".next/**", "public/**", "next-env.d.ts"]),
]);
