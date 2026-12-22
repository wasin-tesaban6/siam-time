export interface Capabilities {
  webgl: boolean;
  /** ใช้โมเดลรุ่นเบา ปิดเงา และจำกัดความละเอียด */
  lite: boolean;
  /** ผู้ใช้ขอประหยัดข้อมูล จึงไม่โหลดโมเดลอดีตล่วงหน้า */
  saveData: boolean;
  reducedMotion: boolean;
}

interface DeviceNavigator extends Navigator {
  deviceMemory?: number;
  connection?: { saveData?: boolean; effectiveType?: string };
}

export function detectCapabilities(): Capabilities {
  const nav = navigator as DeviceNavigator;
  const context = document.createElement("canvas").getContext("webgl2");
  const maxTexture = context ? (context.getParameter(context.MAX_TEXTURE_SIZE) as number) : 0;
  context?.getExtension("WEBGL_lose_context")?.loseContext();
  const saveData = nav.connection?.saveData === true || /2g/.test(nav.connection?.effectiveType ?? "");
  const touch = window.matchMedia("(pointer: coarse)").matches;
  const small = Math.min(window.screen.width, window.screen.height) < 700;
  return {
    webgl: context !== null && maxTexture >= 4096,
    lite: saveData || (touch && small) || (nav.deviceMemory ?? 8) <= 4 || (nav.hardwareConcurrency ?? 8) <= 2,
    saveData,
    reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  };
}
