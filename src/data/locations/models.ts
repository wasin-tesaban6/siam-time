import type { ConfidenceLevel, ModelState } from "../types";

interface Entry {
  /** ชื่อไฟล์ใน public/models/<folder> */
  file: string;
  from: number;
  to: number | null;
  year: string;
  label: string;
  text: string;
  sources: string[];
  confidence?: ConfidenceLevel;
}

const states = (folder: string, entries: Entry[]): ModelState[] =>
  entries.map((e) => ({
    id: `${folder}-${e.file}`,
    kind: e.to === null ? "current" : "historical",
    startBE: e.from,
    endBE: e.to,
    yearLabel: e.year,
    label: { th: e.label },
    description: { th: e.text },
    url: `/models/${folder}/${e.file}.glb`,
    liteUrl: `/models/${folder}/${e.file}-lite.glb`,
    confidence: e.confidence ?? "INTERPRETATIVE",
    sourceIds: e.sources,
  }));

/** แบบจำลองจาก blender/build_sites.py หลักฐานและข้อสันนิษฐานอยู่ใน docs/reconstruction-sites.md */
export const siteModels: Record<string, ModelState[]> = {
  "loc-sukhothai-mahathat": states("sukhothai-mahathat", [
    {
      file: "sukhothai-period",
      from: 1888,
      to: 2310,
      year: "ราวพุทธศตวรรษที่ 19–20",
      label: "วัดกลางเมืองสุโขทัย",
      text: "เจดีย์ประธานทรงดอกบัวตูมกับเจดีย์ทิศแปดองค์บนฐานเดียวกัน มีมณฑปพระอัฏฐารสสองข้างและวิหารหลวงด้านหน้า ผังมีเอกสารรองรับ ส่วนหลังคาวิหาร ยอดมณฑป สีผิว และขนาดของแต่ละองค์เป็นข้อสันนิษฐาน พระพุทธรูปและปูนปั้นไม่ได้จำลองไว้",
      sources: ["silpa-excavation", "fad-sukhothai"],
    },
    {
      file: "current",
      from: 2496,
      to: null,
      year: "ปัจจุบัน",
      label: "โบราณสถานหลังบูรณะ",
      text: "เจดีย์ประธานยังเห็นรูปทรงครบ วิหารเหลือฐานและเสาศิลาแลง ขนาดและตำแหน่งประมาณจากภาพถ่ายโดยเทียบกับพระอัฏฐารสสูงราว 18 ศอก ไม่ได้มาจากการรังวัด",
      sources: ["silpa-excavation", "fad-sukhothai"],
    },
  ]),
  "loc-hariphunchai": states("hariphunchai", [
    {
      file: "first",
      from: 1601,
      to: 1986,
      year: "ราวพุทธศตวรรษที่ 17",
      label: "ปราสาทศิลาแลงตามตำนาน",
      text: "ตำนานเล่าว่าองค์แรกเป็นปราสาทสี่เหลี่ยมสูง 12 ศอกหรือราว 6 เมตร มีซุ้มทะลุกันสี่ด้าน และมีปราสาทศิลาแลงเล็กที่มุมทั้งสี่ ความกว้าง ยอด และลวดลายเป็นข้อสันนิษฐาน แบบนี้จึงแสดงคำบอกเล่า ไม่ใช่หลักฐานทางโบราณคดี",
      sources: ["mgr-hariphunchai", "payap-hariphunchai"],
    },
    {
      file: "restored-1990",
      from: 1986,
      to: 2470,
      year: "หลังราว พ.ศ. 1990",
      label: "พระธาตุสมัยพระเจ้าติโลกราช",
      text: "องค์พระธาตุสูง 92 ศอกหรือราว 46 เมตร ฐานกว้างด้านละ 52 ศอกหรือราว 26 เมตร ใช้รูปทรงที่สืบมาถึงปัจจุบันเป็นหลัก วิหารไม้ด้านหน้าและพื้นที่รอบองค์เป็นข้อสันนิษฐาน",
      sources: ["payap-hariphunchai", "mgr-hariphunchai"],
      confidence: "RECONSTRUCTED",
    },
    {
      file: "current",
      from: 2470,
      to: null,
      year: "ปัจจุบัน",
      label: "พระธาตุสีทองกับวิหารหลวง",
      text: "เจดีย์ทรงระฆังหุ้มทองจังโก มีรั้วรอบและวิหารหลวงด้านหน้า สัดส่วนชั้นย่อยและวิหารประมาณจากภาพถ่าย ลวดลายไม่ได้จำลองครบ",
      sources: ["payap-hariphunchai", "mgr-hariphunchai"],
    },
  ]),
  "loc-chedi-luang-chiang-saen": states("chedi-luang", [
    {
      file: "phra-mueang-kaeo",
      from: 2058,
      to: 2347,
      year: "หลัง พ.ศ. 2058",
      label: "พระธาตุหลังพระเมืองแก้วสร้างเสริม",
      text: "เจดีย์ฐานแปดเหลี่ยมสูงราว 35.5 เมตรฉาบปูนเต็มองค์ รูปทรงอ้างจากองค์ที่เหลืออยู่ ส่วนผิวปูน ส่วนรับองค์ระฆัง และวิหารด้านหน้าเป็นข้อสันนิษฐาน",
      sources: ["wiki-chiang-saen"],
    },
    {
      file: "current",
      from: 2500,
      to: null,
      year: "ปัจจุบัน",
      label: "เจดีย์อิฐหลังบูรณะ",
      text: "เจดีย์อิฐซ้อนชั้น ยอดฉาบปูนสีขาว และวิหารที่มีหลังคาไม้คลุมฐานเดิม สัดส่วนประมาณจากภาพถ่ายและขนาดในเอกสาร",
      sources: ["wiki-chiang-saen", "mgr-chedi-luang"],
    },
  ]),
  "loc-chiang-saen-city": states("chiang-saen-city", [
    {
      file: "walled",
      from: 1871,
      to: 2347,
      year: "ก่อน พ.ศ. 2347",
      label: "กำแพงและประตูเมือง",
      text: "กำแพงช่วงประตูยาวราว 120 เมตร สูง 5 เมตร มีคูน้ำกว้าง 14 เมตรด้านหน้า ความสูงและความกว้างคูอยู่ในช่วงที่เอกสารระบุ ส่วนบนกำแพง บานประตู และสะพานไม้ไม่มีหลักฐานเหลือ จึงเป็นข้อสันนิษฐาน",
      sources: ["wiki-chiang-saen"],
    },
    {
      file: "current",
      from: 2423,
      to: null,
      year: "ปัจจุบัน",
      label: "แนวกำแพงที่เหลืออยู่",
      text: "แนวกำแพงอิฐที่สึกจนสันมน สูงราว 4 ถึง 5 เมตร แบบนี้เป็นตัวแทนลักษณะของกำแพงช่วงประตูหนึ่ง ไม่ใช่การรังวัดประตูใดประตูหนึ่ง",
      sources: ["wiki-chiang-saen"],
    },
  ]),
  "loc-chom-kitti": states("chom-kitti", [
    {
      file: "restored-2228",
      from: 2228,
      to: 2478,
      year: "หลัง พ.ศ. 2228",
      label: "พระธาตุหลังเจ้าเฉลิมเมืองบูรณะ",
      text: "เจดีย์ทรงปราสาทฉาบปูนเต็มองค์ ใช้รูปทรงขององค์ที่เหลืออยู่ แหล่งข้อมูลไม่ได้บอกว่าหุ้มแผ่นทองเมื่อใด แบบนี้จึงแสดงเป็นผิวปูนทั้งองค์ ซึ่งเป็นข้อสันนิษฐาน",
      sources: ["sac-chom-kitti"],
    },
    {
      file: "current",
      from: 2478,
      to: null,
      year: "ปัจจุบัน",
      label: "พระธาตุยอดสีทอง",
      text: "เรือนธาตุผิวเก่า ส่วนบนหุ้มแผ่นโลหะสีทอง สูงราว 13 เมตร สัดส่วนประมาณจากภาพถ่าย ปูนปั้นรูปเทวดาไม่ได้จำลองไว้",
      sources: ["sac-chom-kitti"],
    },
  ]),
  "loc-doi-tung": states("doi-tung", [
    {
      file: "khruba-2470",
      from: 2470,
      to: 2516,
      year: "พ.ศ. 2470",
      label: "เจดีย์คู่สมัยครูบาศรีวิชัย",
      text: "เจดีย์ทรงระฆังแปดเหลี่ยมองค์เล็กสององค์ รูปทรงอ้างจากองค์ปัจจุบันซึ่งบูรณะตามภาพถ่ายเก่า ขนาด สีผิว และลานรอบองค์เป็นข้อสันนิษฐาน",
      sources: ["payap-doi-tung", "asa-doi-tung"],
      confidence: "RECONSTRUCTED",
    },
    {
      file: "covered-2516",
      from: 2516,
      to: 2549,
      year: "พ.ศ. 2516",
      label: "องค์ครอบทรงปราสาท",
      text: "องค์ใหม่สีทองครอบเจดีย์เดิมทั้งสององค์ ฐานสี่เหลี่ยมย่อมุม มีซุ้มจระนำองค์ละสี่ทิศและฉัตรที่มุมทั้งสี่ตามคำบรรยาย สัดส่วนและลวดลายเป็นข้อสันนิษฐาน",
      sources: ["payap-doi-tung", "asa-doi-tung"],
      confidence: "RECONSTRUCTED",
    },
    {
      file: "current",
      from: 2549,
      to: null,
      year: "ปัจจุบัน",
      label: "เจดีย์คู่หลังคืนรูปแบบเดิม",
      text: "กรมศิลปากรรื้อองค์ครอบออกและบูรณะตามภาพถ่ายเก่า แบบนี้ประมาณสัดส่วนจากภาพถ่ายปัจจุบัน ไม่ได้มาจากการรังวัด",
      sources: ["asa-doi-tung", "payap-doi-tung"],
    },
  ]),
  "loc-phra-kaew-chiang-rai": states("phra-kaew", [
    {
      file: "before-1977",
      from: 1928,
      to: 1977,
      year: "ก่อนราว พ.ศ. 1977",
      label: "วัดป่าเยี้ยะก่อนฟ้าผ่า",
      text: "จินตภาพของวัดก่อนเจดีย์พังลงจนพบพระแก้วมรกต ไม่มีหลักฐานบอกรูปทรงเจดีย์หรือวิหารในเวลานั้น แบบนี้ใช้รูปทรงองค์ปัจจุบันแทน จึงเป็นข้อสันนิษฐานทั้งฉาก",
      sources: ["mfu-phra-kaew"],
    },
    {
      file: "current",
      from: 2433,
      to: null,
      year: "ปัจจุบัน",
      label: "เจดีย์ทองกับอุโบสถ",
      text: "เจดีย์แปดเหลี่ยมสีทอง ฐานด้านละ 5.20 เมตรตามเอกสาร กับอุโบสถทรงเชียงแสนชายคาต่ำ ความสูงเจดีย์และขนาดอุโบสถประมาณจากภาพถ่าย",
      sources: ["mfu-phra-kaew"],
    },
  ]),
  "loc-phra-sing-chiang-rai": states("phra-sing", [
    {
      file: "lanna",
      from: 1928,
      to: 2101,
      year: "ราว พ.ศ. 1928",
      label: "วัดสมัยล้านนา",
      text: "จินตภาพของวัดล้านนาขนาดเล็กที่มีวิหารโถงและเจดีย์ทรงระฆัง ไม่มีหลักฐานรูปทรงอาคารสมัยแรกของวัดนี้ จึงเป็นข้อสันนิษฐานทั้งฉาก",
      sources: ["gotoknow-phra-sing", "wiki-phra-sing"],
    },
    {
      file: "current",
      from: 2551,
      to: null,
      year: "ปัจจุบัน",
      label: "อุโบสถและวิหารแก้ว",
      text: "อุโบสถและวิหารแก้วตั้งเคียงกัน ขนาดและระยะประมาณจากภาพถ่าย งานไม้แกะสลัก ช่อฟ้า และพญานาคไม่ได้จำลองไว้",
      sources: ["wiki-phra-sing"],
    },
  ]),
  "loc-doi-chom-thong": states("chom-thong", [
    {
      file: "early",
      from: 1805,
      to: 2101,
      year: "ราว พ.ศ. 1805",
      label: "พระธาตุสมัยตั้งเมืองเชียงราย",
      text: "จินตภาพของพระธาตุขนาดเล็กบนดอยในเวลาที่พญามังรายตั้งเมือง ไม่มีหลักฐานรูปทรงหรือขนาดในสมัยนั้น แบบนี้ย่อจากองค์ปัจจุบัน จึงเป็นข้อสันนิษฐานทั้งฉาก",
      sources: ["wiki-chom-thong"],
    },
    {
      file: "current",
      from: 2535,
      to: null,
      year: "ปัจจุบัน",
      label: "พระธาตุบนดอยจอมทอง",
      text: "เรือนธาตุแปดเหลี่ยมสีขาว ส่วนบนสีทอง สูงราว 14 เมตรจากการประมาณด้วยภาพถ่าย ยังไม่พบขนาดในเอกสาร",
      sources: ["wiki-chom-thong"],
    },
  ]),
};
