import type { HistoricalLocation } from "../types";
import { CC_BY_4, CC_BY_SA_3 } from "./licenses";

/** สถานที่นำร่อง อยุธยา สุโขทัย ลำพูน */
export const pilotLocations: HistoricalLocation[] = [
  {
    id: "loc-ayutthaya-mahathat",
    slug: "wat-mahathat-ayutthaya",
    name: { th: "วัดมหาธาตุ พระนครศรีอยุธยา", en: "Wat Mahathat, Ayutthaya" },
    provinceCode: "TH-14",
    latitude: 14.3569,
    longitude: 100.5675,
    coordinateNote: "พิกัดของวัดจาก Wikipedia",
    eraIds: ["ayutthaya"],
    period: "พุทธศตวรรษที่ 20 เป็นต้นมา",
    summary: {
      th: "วัดสำคัญกลางกรุงศรีอยุธยา พระปรางค์ประธานเคยพังลง ได้รับการสร้างใหม่ให้สูงกว่าเดิม และปัจจุบันเหลือเพียงส่วนฐาน",
    },
    history: [
      {
        th: "พงศาวดารบางฉบับระบุว่าวัดนี้สร้างในสมัยสมเด็จพระบรมราชาธิราชที่ 1 และสมเด็จพระราเมศวรทรงอัญเชิญพระบรมสารีริกธาตุมาบรรจุไว้ใต้ฐานพระปรางค์ประธาน ปีสถาปนายังเป็นข้อถกเถียงระหว่าง พ.ศ. 1917 กับ พ.ศ. 1931",
      },
      {
        th: "ส่วนยอดของพระปรางค์พังลงใน พ.ศ. 2153 และได้รับการบูรณะใน พ.ศ. 2176 โดยก่อยอดใหม่ให้สูงขึ้น เสริมมุขอีกสามด้าน และสร้างปรางค์ขนาดเล็กบนสันหลังคามุขทั้งสี่ทิศ",
      },
    ],
    significance: {
      th: "เป็นที่ประดิษฐานพระบรมสารีริกธาตุกลางราชธานี และเป็นกรณีศึกษาสำคัญของสถาปัตยกรรมปรางค์อยุธยา เพราะมีทั้งซากอาคาร เอกสารของคณะทูตลังกา และงานวิจัยสถาปัตยกรรมให้เทียบกัน",
    },
    currentCondition: {
      th: "พระปรางค์ประธานพังทลายลงแล้ว ภายในเขตวัดยังมีฐานอาคาร ปรางค์และเจดีย์บริวาร รวมถึงพระพุทธรูปจำนวนมาก",
    },
    reconstructionBasis: {
      th: "งานวิจัยของมหาวิทยาลัยศิลปากรเสนอรูปแบบหลังการบูรณะ พ.ศ. 2176 ว่าเป็นพระปรางค์ห้ายอด หุ้มทองจังโกและปิดทอง โดยใช้เอกสารของคณะทูตลังกาในรัชกาลสมเด็จพระเจ้าอยู่หัวบรมโกศประกอบ",
    },
    events: [
      {
        yearBE: 1917,
        dateLabel: "พ.ศ. 1917 หรือ 1931",
        title: { th: "สถาปนาวัด" },
        description: {
          th: "ข้อสันนิษฐานที่ใช้กันทั่วไปคือ พ.ศ. 1917 ในรัชกาลสมเด็จพระบรมราชาธิราชที่ 1 ส่วนงานวิจัยภายหลังเสนอ พ.ศ. 1931 ในรัชกาลสมเด็จพระราเมศวร",
        },
        confidence: "INTERPRETATIVE",
        sourceIds: ["najua-founding"],
      },
      {
        yearBE: 2153,
        dateLabel: "พ.ศ. 2153",
        title: { th: "ยอดพระปรางค์พังลง" },
        description: { th: "เรือนยอดเดิมพังลงในรัชกาลสมเด็จพระเจ้าทรงธรรม" },
        confidence: "VERIFIED",
        sourceIds: ["najua-prasat-thong"],
      },
      {
        yearBE: 2176,
        dateLabel: "พ.ศ. 2176",
        title: { th: "บูรณะเป็นพระปรางค์ห้ายอด" },
        description: {
          th: "สมเด็จพระเจ้าปราสาททองโปรดให้บูรณะใหม่ ยอดสูงกว่าเดิมแต่ยังใช้นพศูลเดิม รูปแบบโดยละเอียดเป็นข้อเสนอจากการศึกษาทางวิชาการ",
        },
        confidence: "RECONSTRUCTED",
        sourceIds: ["najua-prasat-thong"],
      },
      {
        yearBE: 2310,
        dateLabel: "พ.ศ. 2310",
        title: { th: "กรุงศรีอยุธยาถูกทำลาย" },
        description: { th: "กองทัพพม่าเผากรุงศรีอยุธยาและผู้คนต้องทิ้งเมือง ราชธานีไม่ได้สร้างขึ้นใหม่บนพื้นที่เดิม" },
        confidence: "VERIFIED",
        sourceIds: ["unesco-silkroad"],
      },
      {
        yearBE: 2454,
        dateLabel: "ราว พ.ศ. 2454",
        title: { th: "พระปรางค์ประธานพังทลาย" },
        description: { th: "ไม้ที่เสริมไว้ในการบูรณะผุพังลงในรัชกาลที่ 6 ทำให้องค์ปรางค์พังลงมา" },
        confidence: "VERIFIED",
        sourceIds: ["najua-prasat-thong"],
      },
    ],
    photo: {
      file: "Templo_Mahathat,_Ayutthaya,_Tailandia,_2013-08-23,_DD_06.jpg",
      hash: "0/03",
      width: 5366,
      height: 3578,
      alt: { th: "ปรางค์อิฐและพระพุทธรูปปางนั่งท่ามกลางซากฐานอาคารในวัดมหาธาตุ อยุธยา" },
      caption: { th: "ปรางค์และพระพุทธรูปภายในเขตวัด พ.ศ. 2556 องค์ในภาพไม่ใช่พระปรางค์ประธาน" },
      author: "Diego Delso",
      license: "CC BY-SA 3.0",
      licenseUrl: CC_BY_SA_3,
    },
    sourceIds: ["najua-prasat-thong", "najua-founding", "prd-ayutthaya", "unesco-ayutthaya", "unesco-silkroad"],
    models: [
      {
        id: "mahathat-original",
        kind: "historical",
        startBE: 1917,
        endBE: 2153,
        yearLabel: "ก่อน พ.ศ. 2153",
        label: { th: "พระปรางค์องค์แรก" },
        description: {
          th: "พงศาวดารให้ความสูงองค์ปรางค์ไว้ 19 วา หรือราว 38 เมตร นพศูลอีก 3 วา และมีมุขยื่นเฉพาะทิศตะวันออก ส่วนความกว้างฐาน จำนวนชั้น และลวดลายไม่มีตัวเลขระบุ ผู้สร้างแบบสันนิษฐานขึ้น",
        },
        url: "/models/mahathat/original.glb",
        liteUrl: "/models/mahathat/original-lite.glb",
        confidence: "INTERPRETATIVE",
        sourceIds: ["najua-founding", "najua-prasat-thong"],
      },
      {
        id: "mahathat-restored",
        kind: "historical",
        startBE: 2176,
        endBE: 2454,
        yearLabel: "หลัง พ.ศ. 2176",
        label: { th: "พระปรางค์ห้ายอด" },
        description: {
          th: "หลังการบูรณะ องค์ปรางค์สูง 1 เส้น 2 วา หรือราว 44 เมตร ใช้นพศูลเดิมสูง 3 วา มีมุขครบสี่ทิศ ปรางค์บนหลังคามุขทั้งสี่ ปรางค์มุม และเจดีย์ปิดทองแปดองค์ตามงานวิจัย สัดส่วนย่อย ลวดลาย และขนาดระเบียงคดเป็นข้อสันนิษฐานของผู้สร้างแบบ",
        },
        url: "/models/mahathat/restored.glb",
        liteUrl: "/models/mahathat/restored-lite.glb",
        confidence: "RECONSTRUCTED",
        sourceIds: ["najua-prasat-thong"],
      },
      {
        id: "mahathat-current",
        kind: "current",
        startBE: 2454,
        endBE: null,
        yearLabel: "ปัจจุบัน",
        label: { th: "ซากโบราณสถาน" },
        description: {
          th: "พระปรางค์ประธานเหลือเพียงส่วนฐาน แบบนี้จำลองลักษณะโดยรวมจากคำบรรยายและภาพถ่าย ไม่ได้มาจากการรังวัด ขนาดและตำแหน่งของซากจึงเป็นค่าประมาณ",
        },
        url: "/models/mahathat/current.glb",
        liteUrl: "/models/mahathat/current-lite.glb",
        confidence: "INTERPRETATIVE",
        sourceIds: ["najua-prasat-thong", "prd-ayutthaya"],
      },
    ],
  },
  {
    id: "loc-sukhothai-mahathat",
    slug: "wat-mahathat-sukhothai",
    name: { th: "วัดมหาธาตุ สุโขทัย", en: "Wat Mahathat, Sukhothai" },
    provinceCode: "TH-64",
    latitude: 17.0211,
    longitude: 99.7036,
    coordinateNote: "พิกัดกลางของอุทยานประวัติศาสตร์สุโขทัยจาก Wikipedia ยังไม่ใช่พิกัดขององค์เจดีย์",
    eraIds: ["sukhothai"],
    period: "ราวพุทธศตวรรษที่ 18 เป็นต้นมา",
    summary: {
      th: "วัดใจกลางเมืองสุโขทัย มีเจดีย์ประธานทรงพุ่มข้าวบิณฑ์ ล้อมด้วยวิหาร มณฑป โบสถ์ และเจดีย์รายราว 200 องค์",
    },
    history: [
      {
        th: "วัดมหาธาตุตั้งอยู่กลางเมืองตามคติจักรวาลแบบอินเดียโบราณ กรมศิลปากรกำหนดอายุไว้ราวพุทธศตวรรษที่ 18 กลุ่มอาคารประกอบด้วยเจดีย์ประธาน วิหาร โบสถ์ และมณฑปประดิษฐานพระอัฏฐารส ซึ่งเป็นพระพุทธรูปยืนสูงราว 18 ศอก",
      },
      {
        th: "ศิลาจารึกหลักที่ 1 กล่าวถึงวิหาร พระพุทธรูปทอง และพระอัฏฐารสกลางเมืองสุโขทัย เมื่อมีการฟื้นฟูเมืองเก่าหลัง พ.ศ. 2496 วัดนี้เป็นแห่งแรกที่ได้รับการขุดแต่งและบูรณะ",
      },
    ],
    significance: {
      th: "เป็นวัดสำคัญกลางเมืองสุโขทัย และเจดีย์ประธานทรงพุ่มข้าวบิณฑ์หรือทรงดอกบัวตูมเป็นรูปแบบเด่นของสถาปัตยกรรมสุโขทัย",
    },
    currentCondition: {
      th: "เป็นโบราณสถานที่ผ่านการขุดแต่งและบูรณะแล้ว เจดีย์ประธานยังคงรูปทรง ส่วนวิหารเหลือฐานและแนวเสาศิลาแลง",
    },
    reconstructionBasis: {
      th: "มีซากอาคารในพื้นที่ จารึก และภาพถ่ายระหว่างการขุดแต่งให้ศึกษา แบบจำลองวางผังตามเอกสาร ส่วนขนาดประมาณจากภาพถ่าย และหลังคาวิหารเป็นข้อสันนิษฐาน เพราะยังไม่ได้ใช้แบบสำรวจรังวัด",
    },
    events: [
      {
        yearBE: 1701,
        dateLabel: "ราวพุทธศตวรรษที่ 18",
        title: { th: "เริ่มมีวัดมหาธาตุ" },
        description: { th: "อายุโดยประมาณตามข้อมูลของกรมศิลปากร แหล่งอ้างอิงไม่ได้ระบุปีหรือผู้สร้าง" },
        confidence: "INTERPRETATIVE",
        sourceIds: ["fad-sukhothai"],
      },
      {
        yearBE: 2496,
        dateLabel: "หลัง พ.ศ. 2496",
        title: { th: "ขุดแต่งและบูรณะ" },
        description: {
          th: "มีการตั้งคณะกรรมการฟื้นฟูเมืองสุโขทัยใน พ.ศ. 2496 และเริ่มขุดแต่งบูรณะที่วัดมหาธาตุเป็นแห่งแรก",
        },
        confidence: "VERIFIED",
        sourceIds: ["fad-sukhothai", "silpa-excavation"],
      },
    ],
    photo: {
      file: "Wat_Mahathat_Sukhothai_at_sunset.jpg",
      hash: "8/8d",
      width: 5155,
      height: 3437,
      alt: { th: "วัดมหาธาตุ สุโขทัย ยามเย็น เจดีย์ประธานและพระพุทธรูปสะท้อนเงาในสระน้ำ" },
      caption: { th: "เจดีย์ประธานและกลุ่มอาคารมองข้ามสระน้ำยามเย็น" },
      author: "Supanut Arunoprayote",
      license: "CC BY 4.0",
      licenseUrl: CC_BY_4,
    },
    sourceIds: ["fad-sukhothai", "silpa-excavation"],
    models: [],
  },
  {
    id: "loc-hariphunchai",
    slug: "wat-phra-that-hariphunchai",
    name: { th: "วัดพระธาตุหริภุญชัย", en: "Wat Phra That Hariphunchai" },
    provinceCode: "TH-51",
    latitude: 18.5775,
    longitude: 99.0078,
    coordinateNote: "พิกัดของวัดจาก Wikipedia",
    eraIds: ["hariphunchai", "lanna"],
    period: "ราวพุทธศตวรรษที่ 17 เป็นต้นมา",
    summary: {
      th: "พระธาตุกลางเมืองลำพูนที่เปลี่ยนรูปทรงมาแล้วหลายครั้ง จากทรงปราสาทสี่เหลี่ยมก่อศิลาแลง สู่เจดีย์ทรงระฆังสีทองในปัจจุบัน",
    },
    history: [
      {
        th: "พระเจ้าอาทิตยราชทรงสถาปนาพระธาตุในราวพุทธศตวรรษที่ 17 ตำนานกล่าวว่าองค์เดิมเป็นสถูปทรงปราสาทสี่เหลี่ยม มีซุ้มทางเข้าทั้งสี่ด้านและก่อด้วยศิลาแลง",
      },
      {
        th: "หลังพญามังรายยึดเมืองหริภุญชัย องค์พระธาตุได้รับการดัดแปลง แต่แหล่งข้อมูลอธิบายรูปทรงช่วงนี้ไม่ตรงกัน จนถึงราว พ.ศ. 1990 พระเจ้าติโลกราชทรงบูรณะครั้งใหญ่ เสริมองค์พระธาตุให้สูง 92 ศอก ฐานกว้างยาวด้านละ 52 ศอก",
      },
    ],
    significance: {
      th: "เป็นพระธาตุสำคัญของล้านนาและพระธาตุประจำปีระกา รูปทรงที่ซ้อนกันหลายสมัยทำให้เห็นการเปลี่ยนผ่านจากหริภุญชัยสู่ล้านนาในองค์เดียว",
    },
    currentCondition: {
      th: "ยังเป็นวัดที่ใช้งานอยู่ องค์พระธาตุเป็นเจดีย์ทรงระฆังสีทองในสภาพสมบูรณ์",
    },
    reconstructionBasis: {
      th: "รูปแบบก่อน พ.ศ. 1990 ที่พบในแหล่งข้อมูลมาจากตำนานเป็นหลัก แบบจำลององค์แรกจึงเป็นข้อสันนิษฐาน ส่วนองค์หลัง พ.ศ. 1990 ใช้ความสูงและความกว้างฐานจากเอกสาร",
    },
    events: [
      {
        yearBE: 1601,
        dateLabel: "ราวพุทธศตวรรษที่ 17",
        title: { th: "สถาปนาพระธาตุ" },
        description: { th: "พระเจ้าอาทิตยราชทรงสร้างเพื่อประดิษฐานพระบรมสารีริกธาตุ รูปทรงเดิมทราบจากตำนาน" },
        confidence: "INTERPRETATIVE",
        sourceIds: ["payap-hariphunchai"],
      },
      {
        yearBE: 1951,
        dateLabel: "ราว พ.ศ. 1951",
        title: { th: "ประดับทององค์พระธาตุ" },
        description: { th: "มีการประดับทององค์พระธาตุในรัชกาลพระเจ้าแสนเมืองมา" },
        confidence: "INTERPRETATIVE",
        sourceIds: ["payap-hariphunchai"],
      },
      {
        yearBE: 1990,
        dateLabel: "ราว พ.ศ. 1990",
        title: { th: "บูรณะเป็นรูปทรงปัจจุบัน" },
        description: {
          th: "พระเจ้าติโลกราชทรงบูรณะร่วมกับพระมหาเมธังกรเถระ บางแหล่งระบุ พ.ศ. 1986",
        },
        confidence: "INTERPRETATIVE",
        sourceIds: ["payap-hariphunchai", "mgr-hariphunchai"],
      },
    ],
    photo: {
      file: "Wat_Phra_That_Hariphunchai_(II).jpg",
      hash: "2/29",
      width: 4856,
      height: 3237,
      alt: { th: "พระธาตุหริภุญชัยสีทองกับวิหารไม้แกะสลักยามพลบค่ำ จังหวัดลำพูน" },
      caption: { th: "องค์พระธาตุและวิหารยามพลบค่ำ" },
      author: "Supanut Arunoprayote",
      license: "CC BY 4.0",
      licenseUrl: CC_BY_4,
    },
    sourceIds: ["payap-hariphunchai", "mgr-hariphunchai"],
    models: [],
  },
];
