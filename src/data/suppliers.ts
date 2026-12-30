import type { LucideIcon } from 'lucide-react';
import {
  BadgeCheck,
  Boxes,
  Building2,
  CircleDollarSign,
  Factory,
  Globe2,
  Handshake,
  Landmark,
  Layers,
  PackageCheck,
  ScanSearch,
  Ship,
  Sparkles,
  Warehouse,
} from 'lucide-react';

export interface Platform {
  name: string;
  url: string;
  region: string;
  bestFor: string;
  access: string;
  caution: string;
  tone: string;
  featured?: boolean;
}

export const platforms: Platform[] = [
  {
    name: 'Alibaba.com',
    url: 'https://www.alibaba.com',
    region: 'Global · China-heavy',
    bestFor: 'Machinery, electronics, packaging, consumer goods, OEM/ODM',
    access: 'ค้นหาฟรี · ต้องสมัครบัญชีสำหรับ RFQ/แชท · Trade Assurance และบริการเสริมมีค่าใช้จ่าย حسبผู้ขาย',
    caution: 'มีทั้งโรงงานและเทรดเดอร์ปนกัน ดูปีที่ก่อตั้ง พื้นที่โรงงาน ใบรับรอง และขอดูโรงงานจริงผ่านวิดีโอ',
    tone: '#f97316',
    featured: true,
  },
  {
    name: 'Global Sources',
    url: 'https://www.globalsources.com',
    region: 'Asia · Hong Kong/China',
    bestFor: 'Consumer electronics, gifts, home products, fashion, verified exporters',
    access: 'ค้นหาฟรี · การจองงานแสดงสินค้าและบริการ sourcing บางประเภทมีค่าใช้จ่าย',
    caution: 'ตรวจสอบว่าผู้ขายเป็นผู้ผลิตหรือตัวแทน และขอใบรับรองที่ตรงกับตลาดปลายทาง',
    tone: '#0ea5e9',
    featured: true,
  },
  {
    name: 'Made-in-China.com',
    url: 'https://www.made-in-china.com',
    region: 'China',
    bestFor: 'เครื่องจักร วัสดุก่อสร้าง ยานยนต์ และสินค้าอุตสาหกรรม',
    access: 'ค้นหาฟรี · แพ็กเกจซัพพลายเออร์/premium และรายงานตรวจโรงงานมีค่าใช้จ่าย',
    caution: 'ป้าย Audited Supplier ไม่ได้ครอบคลุมทุกสินค้า ต้องตรวจขอบเขตการตรวจและวันหมดอายุ',
    tone: '#dc2626',
    featured: true,
  },
  {
    name: '1688.com',
    url: 'https://www.1688.com',
    region: 'China domestic',
    bestFor: 'สินค้าราคาส่งในตลาดจีน MOQ ต่ำ ต้นทุนต่ำ',
    access: 'ต้องมีบัญชี/ตัวแทนในจีนและ Forwarder · หน้าส่วนใหญ่เป็นภาษาจีน',
    caution: 'ไม่ใช่ช่องทางส่งออกโดยตรง ผู้นำเข้าต้องมีตัวแทนตรวจสินค้า รวบรวมสินค้า และจัดการภาษี/ศุลกากร',
    tone: '#f59e0b',
  },
  {
    name: 'IndiaMART',
    url: 'https://www.indiamart.com',
    region: 'India',
    bestFor: 'เครื่องเทศ พัลส์ อาหารแห้ง สิ่งทอ บรรจุภัณฑ์ และอะไหล่',
    access: 'ค้นหาฟรี · ผู้ขายอาจต้องซื้อแพ็กเกจ lead · ผู้ซื้อขอใบเสนอราคาได้',
    caution: 'ตรวจสอบ GST, IEC, ใบรับรอง FSSAI (อาหาร) และขอตัวอย่างก่อนสั่งผลิต',
    tone: '#16a34a',
  },
  {
    name: 'Europages',
    url: 'https://www.europages.com',
    region: 'Europe',
    bestFor: 'เครื่องจักรคุณภาพสูง อาหาร เครื่องสำอาง บรรจุภัณฑ์ และบริการวิศวกรรม',
    access: 'ค้นหาฟรี · การติดต่อผู้ขายบางรายอาจต้องสมัครสมาชิก',
    caution: 'ราคาสูงกว่าแหล่งเอเชียแต่ได้มาตรฐาน EU; ตรวจสอบ CE, REACH, ข้อกำหนดอาหาร EU',
    tone: '#2563eb',
  },
  {
    name: 'Kompass',
    url: 'https://www.kompass.com',
    region: 'Global · Europe-heavy',
    bestFor: 'ข้อมูลบริษัทอุตสาหกรรม ผู้ผลิต และผู้จัดจำหน่ายระดับมืออาชีพ',
    access: 'ค้นหาข้อมูลพื้นฐานฟรี · รายงานเชิงลึก/ข้อมูลติดต่อเต็มรูปแบบมีค่าใช้จ่าย',
    caution: 'ข้อมูลบริษัทอาจไม่ทันสมัย ตรวจสอบทะเบียนพาณิชย์และเว็บไซต์บริษัทล่าสุดประกอบ',
    tone: '#7c3aed',
  },
  {
    name: 'go4WorldBusiness',
    url: 'https://www.go4worldbusiness.com',
    region: 'Global · India-based',
    bestFor: 'Buy leads และ supplier directory ในเอเชีย ตะวันออกกลาง แอฟริกา',
    access: 'สมัครฟรี · แพ็กเกจพรีเมียมเริ่ม $75/เดือน (ตรวจราคาล่าสุดก่อนสมัคร)',
    caution: 'ใช้คู่กับรายงาน Buyer Leads ของเรา และตรวจสอบผู้ขายด้วย KYC ทุกครั้ง',
    tone: '#0d9488',
  },
  {
    name: 'Freshdi',
    url: 'https://freshdi.com',
    region: 'Global',
    bestFor: 'RFQ อาหาร เกษตร เคมีภัณฑ์ พลังงาน และสินค้าอุตสาหกรรม',
    access: 'สมัครฟรี · ตรวจสอบค่าบริการ/เครดิตก่อนชำระเงิน',
    caution: 'ข้อมูลบางส่วนอาจถูกเก็บโดย AI จากแหล่งสาธารณะ ต้องยืนยันตัวตนและเอกสารทุกครั้ง',
    tone: '#059669',
  },
  {
    name: 'Thomasnet',
    url: 'https://www.thomasnet.com',
    region: 'North America',
    bestFor: 'ชิ้นส่วนอุตสาหกรรม อะไหล่ เครื่องจักร และผู้ผลิตในสหรัฐฯ/แคนาดา',
    access: 'ค้นหาฟรี · การติดต่อบางผู้ขายต้องสมัครสมาชิก',
    caution: 'ต้นทุนสูง เหมาะกับสินค้ามูลค่าสูงหรือตลาดสหรัฐฯ ที่ต้องการที่มาแบบNearshore',
    tone: '#475569',
  },
];

export interface SupplierNeed {
  id: string;
  product: string;
  keywords: string[];
  category: string;
  clusters: string[];
  mustHave: string[];
  qc: string[];
  proof: string;
}

export const supplierNeeds: SupplierNeed[] = [
  {
    id: 'pulses',
    product: 'Red Lentils, Chickpeas & Green Gram',
    keywords: ['lentil', 'chickpea', 'green gram', 'pulse', 'masoor', 'kabuli', 'พัลส์', 'ถั่ว'],
    category: 'Agriculture & Food',
    clusters: ['แคนาดา (แดง/เขียว)', 'ออสเตรเลีย', 'อินเดีย', 'เมียนมา', 'เอธิโอเปีย', 'อาร์เจนตินา'],
    mustHave: [
      'Phytosanitary Certificate จากหน่วยงานเกษตรประเทศผู้ส่งออก',
      'Certificate of Origin',
      'ผลตรวจสารกำจัดศัตรูพืชและโลหะหนักจากห้องแล็บที่ยอมรับ',
      'ใบรับรอง Fumigation (ถ้าปลายทางกำหนด) และ WASO/ใบรับรองน้ำหนัก',
    ],
    qc: ['ความชื้น ≤ 12–13%', 'สิ่งเจือปน ≤ 1–2%', 'เมล็ดแตก/หัก ≤ 2–3%', 'ความสม่ำเสมอของขนาดและสี', 'บรรจุภัณฑ์ 25/50 กก. PP หรือตามที่ผู้ซื้อกำหนด'],
    proof: 'ขอตัวอย่าง sealed sample + ผลแล็บล็อตล่าสุด + ประวัติการส่งออกไปตลาดเดียวกัน 2–3 ปี',
  },
  {
    id: 'cardamom',
    product: 'Green Cardamom (6–8 mm+)',
    keywords: ['cardamom', 'spice', 'กระวาน', 'การ์ดามอม', 'เครื่องเทศ'],
    category: 'Agriculture & Food',
    clusters: ['กัวเตมาลา', 'อินเดีย (Kerala/Tamil Nadu)', 'แทนซาเนีย', 'เวียดนาม', 'ศรีลังกา'],
    mustHave: [
      'Phytosanitary Certificate และ Certificate of Origin',
      'ผลตรวจ pesticide residues (MRL) ตามตลาดปลายทาง',
      'COA: ขนาดผล/mm, ความชื้น, volatile oil, สี',
      'ใบอนุญาตนำเข้า/registration ของผู้นำเข้าในอินเดีย (เช่น FSSAI)',
    ],
    qc: ['ขนาด 6–7 mm หรือ 8 mm+ ตามที่ตกลง', 'สีเขียวสดUniform', 'ความชื้น ≤ 10–12%', 'กลิ่นหอม/volatile oil ขั้นต่ำ', 'คัดสิ่งแปลกปลอมและเมล็ดเสีย'],
    proof: 'ตรวจสอบแหล่งปลูกและข้อกำหนด MRL ของอินเดียก่อนจัดหา; ขอตัวอย่าง 2–3 ล็อตเพื่อเทียบคุณภาพ',
  },
  {
    id: 'cashew',
    product: 'Cashew Nuts (W240 / W320)',
    keywords: ['cashew', 'nut', 'มะม่วงหิมพานต์', 'เม็ดมะม่วง'],
    category: 'Agriculture & Food',
    clusters: ['เวียดนาม', 'อินเดีย', 'ไอวอรีโคสต์', 'แทนซาเนีย', 'อินโดนีเซีย', 'บราซิล'],
    mustHave: [
      'Phytosanitary Certificate และใบรับรองสุขอนามัย',
      'ผลตรวจ aflatoxin และ salmonella ตามตลาดปลายทาง',
      'COA ระบุเกรด (W240/W320), ความชื้น, broken %, whole count/lb',
      'เอกสารกำกับบรรจุภัณฑ์และวันผลิต/วันหมดอายุ',
    ],
    qc: ['เกรดและเปอร์เซ็นต์เมล็ดเต็ม', 'ความชื้น ≤ 5%', 'ไม่มีแมลง/รา/กลิ่นผิดปกติ', 'สุ่มตรวจ aflatoxin', 'บรรจุภัณฑ์สุญญากาศ/ไนโตรเจนตามต้องการ'],
    proof: 'ขอใบรับรองห้องแล็บและภาพถ่ายล็อตจริง; สำหรับสหรัฐฯ ตรวจ FDA FSVP และForeign Supplier Verification Program',
  },
  {
    id: 'tuna',
    product: 'Frozen Yellowfin Tuna',
    keywords: ['tuna', 'fish', 'seafood', 'ทูน่า', 'ปลา'],
    category: 'Seafood & Aquaculture',
    clusters: ['เอกวาดอร์', 'ฟิลิปปินส์', 'อินโดนีเซีย', 'เวียดนาม', 'ไทย', 'เซเนกัล'],
    mustHave: [
      'Health Certificate & Catch Certificate (ถ้าตลาด EU กำหนด)',
      'US FDA Food Facility Registration + FSVP (สำหรับสหรัฐฯ)',
      'NOAA SIMP / เอกสารตรวจสอบการทำประมง (สำหรับสหรัฐฯ)',
      'ผลตรวจ histamine, heavy metals (เช่น mercury), microbiology และอุณหภูมิ core',
    ],
    qc: ['ชนิด Thunnus albacares ถูกต้อง', 'น้ำหนัก/ชิ้นและ glaze %', 'อุณหภูมิ ≤ -18°C ตลอดสาย', 'รูปแบบตามที่ผู้ซื้อระบุ (standard / filtered woodsmoke)', 'บรรจุ Master carton แข็งแรง'],
    proof: 'ตรวจสอบโรงงานแปรรูปทะเลที่ได้รับอนุมัติเลข EU/US FDA และขอใบรับรองผลตรวจล็อตล่าสุด',
  },
  {
    id: 'barley',
    product: 'Feed Grade Barley',
    keywords: ['barley', 'grain', 'feed', 'ข้าวบาร์เลย์', 'ธัญพืช'],
    category: 'Agriculture & Food',
    clusters: ['ออสเตรเลีย', 'ฝรั่งเศส', 'ยูเครน', 'บราซิล', 'แคนาดา', 'อาร์เจนตินา'],
    mustHave: [
      'Phytosanitary Certificate และ Certificate of Origin',
      'GACC registration ของโรงสี/ผู้ส่งออกต่างประเทศสำหรับการส่งออกไปจีน',
      'Quality Certificate: test weight, moisture, foreign material',
      'เอกสารการขนส่งเทกอง (charter party / bill of lading) และประกันภัย',
    ],
    qc: ['Test weight ≥ 62.5 kg/hl', 'ความชื้น ≤ 12.5%', 'สิ่งเจือปน ≤ 1.5%', 'ตรวจสอบสารปนเปื้อน/ mycotoxin ตามข้อกำหนดจีน', 'การจัดการอุณหภูมิและความชื้นระหว่างขนส่ง'],
    proof: 'ตรวจสอบรายชื่อโรงสีที่ขึ้นทะเบียน GACC และประวัติการส่งมอบเทกอง; ใช้ SGS/Intertek ตรวจตอนโหลดและปลายทาง',
  },
  {
    id: 'solar',
    product: 'Solar Panels (Mono / Poly / TOPCon)',
    keywords: ['solar', 'panel', 'photovoltaic', 'pv', 'โซลาร์', 'แผง'],
    category: 'Energy & Solar',
    clusters: ['จีน', 'เวียดนาม', 'มาเลเซีย', 'ไทย', 'อินเดีย', 'ตุรกี'],
    mustHave: [
      'IEC 61215 และ IEC 61730 test reports',
      'CE / UKCA (ตามตลาด) และ datasheet ระบุ wattage, efficiency, temperature coefficient',
      'SASO/SABER (ซาอุดีอาระเบีย) หรือมาตรฐานประเทศปลายทาง',
      'ใบรับรองโรงงาน ISO 9001/14001, ประกันผลิตภัณฑ์และประกันกำลังไฟฟ้า',
    ],
    qc: ['Flash test report ต่อชุด/ต่อพาเลท', 'EL test สำหรับตรวจ micro-crack', 'กำลังไฟคลาดเคลื่อนไม่เกิน ±3–5%', 'กรอบอะลูมิเนียม ความหนาแผง และกล่องต่อสาย', 'ตรวจสอบว่าเป็น Grade A ไม่ใช่ Grade B (สำหรับงานโปรเจกต์)'],
    proof: 'ขอ BloombergNEF Tier 1 status (ถ้าเกี่ยวข้อง), ประวัติโครงการอ้างอิง และสุ่มตรวจ EL จากล็อตผลิตจริง',
  },
  {
    id: 'foam',
    product: 'PU Foam Pillow Machine',
    keywords: ['foam', 'pillow', 'machine', 'pu', 'โฟม', 'หมอน', 'เครื่องจักร'],
    category: 'Machinery & Equipment',
    clusters: ['จีน (กวางตุ้ง/เจ้อเจียง)', 'ตุรกี', 'อิตาลี', 'เยอรมนี', 'เกาหลีใต้', 'ไต้หวัน'],
    mustHave: [
      'CE Declaration of Conformity และเอกสารระบบไฟฟ้า/แรงดัน',
      'Drawing/spec sheet: กำลังไฟ 10 kW, น้ำหนัก ~1,000 kg, capacity ต่อชั่วโมง',
      'คู่มือการใช้งานภาษาอังกฤษ รายการอะไหล่ และเงื่อนไขรับประกัน',
      'แผนติดตั้ง/ทดสอบเดินเครื่อง (FAT) และการอบรมผู้ปฏิบัติงาน',
    ],
    qc: ['Factory Acceptance Test (FAT) ก่อนส่ง', 'ทดลองผลิตชิ้นงานตัวอย่างพร้อมวิดีโอ', 'ตรวจสอบ safety guard, PLC และระบบทำความร้อน', 'ความครบถ้วนของอะไหล่สำรอง', 'เวลาตอบสนองหลังการขาย'],
    proof: 'ขอรายชื่อลูกค้าอ้างอิง 2–3 ราย + วิดีโอโรงงานผลิตและเครื่องที่กำลังเดินอยู่ + สัญญาระบุ penalty ด้านเวลาส่งมอบ',
  },
  {
    id: 'packaging',
    product: 'Paper & Cardboard Packaging',
    keywords: ['packaging', 'box', 'carton', 'kraft', 'paper', 'บรรจุภัณฑ์', 'กล่อง', 'กระดาษ'],
    category: 'Packaging & Printing',
    clusters: ['เวียดนาม', 'จีน', 'ไทย', 'อินโดนีเซีย', 'มาเลเซีย', 'ตุรกี', 'โปแลนด์'],
    mustHave: [
      'FSC Chain of Custody (ถ้าต้องการ) และใบรับรองวัสดุสัมผัสอาหาร',
      'Artwork proof / dieline และข้อกำหนดสี (Pantone)',
      'รายงานทดสอบความแข็งแรง (bursting strength, ECT) และความชื้น',
      'ข้อกำหนด EU Packaging & Packaging Waste Regulation / labeling ประเทศปลายทาง',
    ],
    qc: ['ขนาดคลาดเคลื่อน ±1–2 mm', 'ความหนาและชนิดกระดาษตรงสเปก', 'สีและตำแหน่งพิมพ์ตรง proof', 'การประกอบ/กาวไม่หลุด', 'ทดสอบบรรจุสินค้าจริงก่อนส่ง'],
    proof: 'ขอ sample พร้อม dieline และกล่องทดสอบ; ตรวจสอบว่ามีโรงพิมพ์ใน-house หรือส่งต่อ',
  },
];

export interface WorkflowStep {
  step: string;
  title: string;
  detail: string;
  icon: LucideIcon;
}

export const workflowSteps: WorkflowStep[] = [
  {
    step: '01',
    title: 'เขียนสเปกให้ซัพพลายเออร์ตอบตรงกัน',
    detail:
      'ระบุสินค้า เกรด ขนาด บรรจุภัณฑ์ ปริมาณ Incoterms ปลายทาง ใบรับรอง และวันที่ต้องการสินค้า ใช้ RFQ ตารางเดียวกันกับทุกเจ้าเพื่อเปรียบเทียบได้จริง',
    icon: Layers,
  },
  {
    step: '02',
    title: 'สร้าง Longlist 10–15 ราย',
    detail:
      'ผสมแหล่งค้นหา 2–3 แพลตฟอร์ม + งานแสดงสินค้า + การแนะนำจากลูกค้าหรือ Forwarder หลีกเลี่ยงการพึ่งพาแหล่งเดียวหรือผู้ขายรายเดียว',
    icon: ScanSearch,
  },
  {
    step: '03',
    title: 'คัดกรองนิติบุคคลและโรงงาน',
    detail:
      'ตรวจใบอนุญาตประกอบกิจการ เลขผู้เสียภาษี ทะเบียนส่งออก เว็บไซต์ ที่อยู่โรงงาน ปีที่ก่อตั้ง กำลังการผลิต และชื่อ-บัญชีธนาคารให้ตรงกับคู่สัญญา',
    icon: Landmark,
  },
  {
    step: '04',
    title: 'ขอใบเสนอราคาและเปรียบเทียบ',
    detail:
      'เทียบราคาต่อหน่วย, MOQ, lead time, เงื่อนไขชำระ, อายุใบเสนอราคา, การบรรจุ, ค่าขนส่ง และค่าธรรมเนียมแอบแฝง ในตารางเดียว',
    icon: CircleDollarSign,
  },
  {
    step: '05',
    title: 'สั่งตัวอย่างและทดสอบ',
    detail:
      'เก็บ sample counter-sample ที่ซีลทั้งสองฝ่าย หากเป็นอาหาร/เคมี/ไฟฟ้าให้ตรวจห้องแล็บและเก็บผลทดสอบเป็นเอกสารแนบสัญญา',
    icon: PackageCheck,
  },
  {
    step: '06',
    title: 'ตรวจโรงงานและอ้างอิงลูกค้า',
    detail:
      'ขอวิดีโอเดินโรงงานสด ๆ หรือจ้าง Audit เต็มรูปแบบ โทรหาลูกค้าอ้างอิง 2–3 ราย และตรวจสอบว่ามีการผลิตจริง ไม่ใช่โรงงานเปล่าหรือเทรดเดอร์แอบอ้าง',
    icon: Factory,
  },
  {
    step: '07',
    title: 'เริ่ม Trial Order แล้วค่อยขยาย',
    detail:
      'เริ่มจากล็อตเล็ก กำหนด Pre-shipment Inspection และเอกสารครบก่อนปล่อยเงินส่วนที่เหลือ บันทึกข้อบกพร่องและเวลาตอบสนองก่อนเพิ่มปริมาณ',
    icon: Ship,
  },
];

export const verificationChecks = [
  { group: 'นิติบุคคล', items: ['ใบอนุญาต/ทะเบียนบริษัทตรงชื่อผู้ขาย', 'เลขประจำตัวผู้เสียภาษีและที่อยู่ตรงบิล/สัญญา', 'ชื่อบัญชีผู้รับเงินตรงชื่อนิติบุคคลในสัญญา', 'ตรวจ sanctions / adverse media / คดีความ'] },
  { group: 'โรงงาน & ผลิตภัณฑ์', items: ['วิดีโอหรือการเข้าตรวจโรงงานจริง', 'ใบรับรอง ISO/CE/FDA/HACCP/FSC ตรงขอบเขตและยังไม่หมดอายุ', 'ผลทดสอบสินค้าจากห้องแล็บอิสระ', 'กำลังการผลิตและ Lead time เพียงพอกับออเดอร์'] },
  { group: 'การค้า & เอกสาร', items: ['ใบเสนอราคามีเลขที่ วันออก และวันหมดอายุ', 'เงื่อนไขชำระไม่เสี่ยงเกินไป (เลี่ยง 100% ล่วงหน้า)', 'มี Inspection / Claim / Arbitration clause ในสัญญา', 'ตรวจเอกสารศุลกากรและพิกัด HS ก่อนจัดส่ง'] },
];

export const supplierRedFlags = [
  'ราคาต่ำกว่าตลาดมากอย่างผิดปกติ หรือเปลี่ยนราคาหลังรับมัดจำ',
  'บัญชีธนาคารเป็นชื่อบุคคลอื่น คนละประเทศ หรือแจ้งเปลี่ยนบัญชีกระทันหันทางอีเมล',
  'ปฏิเสธวิดีโอโรงงานสด ๆ / ปฏิเสธการตรวจก่อนส่ง / ไม่มีลูกค้าอ้างอิง',
  'ใบรับรองดูปลอมหรือชื่อบริษัทไม่ตรงกับใบเสนอราคา',
  'เร่งเร้าให้โอนเงิน 100% ล่วงหน้า หรืออ้างว่าต้องจ่ายค่าธรรมเนียมปลดล็อกก่อน',
  'ใช้โดเมนอีเมลฟรี (Gmail/Hotmail) ในการเจรจาสัญญามูลค่าสูง',
];

export const sourcingIcons = { BadgeCheck, Boxes, Building2, Globe2, Handshake, Sparkles, Warehouse };
