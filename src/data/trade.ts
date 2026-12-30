import type { LucideIcon } from 'lucide-react';
import {
  Anchor,
  BadgeCheck,
  Banknote,
  ClipboardList,
  FileBadge2,
  FileCheck2,
  FileSignature,
  FileText,
  Handshake,
  Landmark,
  MessageSquareText,
  PackageCheck,
  ReceiptText,
  Scale,
  Ship,
  ShieldCheck,
  Target,
  Timer,
  Wallet,
} from 'lucide-react';

export interface TradeDoc {
  id: string;
  no: string;
  name: string;
  thai: string;
  issuer: string;
  when: string;
  purpose: string;
  fields: string[];
  icon: LucideIcon;
  tone: string;
}

export const tradeDocs: TradeDoc[] = [
  {
    id: 'quotation',
    no: '01',
    name: 'Quotation',
    thai: 'ใบเสนอราคา',
    issuer: 'ผู้ขาย / ผู้ส่งออก',
    when: 'ก่อนตกลงซื้อขาย',
    purpose: 'กำหนดราคา สเปก ปริมาณ และเงื่อนไขให้ผู้ซื้อตัดสินใจ',
    fields: ['เลขที่และวันที่ออก', 'รายละเอียดสินค้า/สเปก', 'ราคาต่อหน่วยและสกุลเงิน', 'Incoterms และสถานที่', 'เงื่อนไขชำระและวันหมดอายุ', 'เวลาผลิต/ส่งมอบและบรรจุภัณฑ์'],
    icon: FileText,
    tone: '#2563eb',
  },
  {
    id: 'pi',
    no: '02',
    name: 'Proforma Invoice (PI)',
    thai: 'ใบแจ้งหนี้ชั่วคราว',
    issuer: 'ผู้ขาย',
    when: 'หลังตกลงเงื่อนไข / ก่อนเปิด L/C หรือโอนมัดจำ',
    purpose: 'ยืนยันคำสั่งซื้อและใช้เป็นเอกสารประกอบการโอนเงิน/เปิด L/C',
    fields: ['ชื่อที่อยู่ผู้ซื้อและผู้ขาย', 'รายละเอียดสินค้าและ HS Code', 'ราคา เงื่อนไขชำระ และ Incoterms', 'ธนาคารผู้รับเงินและเลขบัญชี', 'วันส่งมอบและวันหมดอายุ PI', 'ลายเซ็นผู้มีอำนาจ'],
    icon: ReceiptText,
    tone: '#7c3aed',
  },
  {
    id: 'po',
    no: '03',
    name: 'Purchase Order (PO)',
    thai: 'ใบสั่งซื้อ',
    issuer: 'ผู้ซื้อ',
    when: 'เมื่อผู้ซื้อตัดสินใจสั่งซื้อ',
    purpose: 'เป็นคำสั่งซื้ออย่างเป็นทางการและใช้เทียบกับ PI',
    fields: ['เลขที่ PO และวันที่', 'สินค้า/สเปก/จำนวน', 'ราคาและเงื่อนไขชำระ', 'สถานที่ส่งมอบและกำหนดเวลา', 'เอกสารที่ต้องส่งมอบ', 'ผู้อนุมัติ/ผู้มีอำนาจลงนาม'],
    icon: ClipboardList,
    tone: '#0d9488',
  },
  {
    id: 'contract',
    no: '04',
    name: 'Sales Contract',
    thai: 'สัญญาซื้อขาย',
    issuer: 'ทั้งสองฝ่าย',
    when: 'ก่อนเริ่มผลิตหรือก่อนเปิด L/C',
    purpose: 'กำหนดสิทธิ หน้าที่ และกลไกแก้ข้อพิพาทอย่างครบถ้วน',
    fields: ['คู่สัญญาและที่อยู่ตามกฎหมาย', 'รายละเอียดสินค้าและมาตรฐาน', 'Incoterms 2020 และจุดส่งมอบ', 'เงื่อนไขชำระและหลักประกัน', 'ตรวจรับ/เคลม/ค่าปรับล่าช้า', 'กฎหมายที่ใช้บังคับและอนุญาโตตุลาการ'],
    icon: FileSignature,
    tone: '#b45309',
  },
  {
    id: 'ci',
    no: '05',
    name: 'Commercial Invoice (CI)',
    thai: 'ใบแจ้งหนี้ทางการค้า',
    issuer: 'ผู้ขาย',
    when: 'หลังจัดส่งสินค้า',
    purpose: 'ใช้เรียกเก็บเงินและเป็นเอกสารศุลกากรหลักของผู้นำเข้า',
    fields: ['เลขที่และวันที่', 'ชื่อที่อยู่ผู้ซื้อ/ผู้ขาย', 'รายละเอียดสินค้าและ HS Code', 'จำนวน ราคาต่อหน่วย มูลค่ารวม', 'Incoterms และประเทศกำเนิด', 'เงื่อนไขชำระและเลข L/C (ถ้ามี)'],
    icon: FileCheck2,
    tone: '#dc2626',
  },
  {
    id: 'packing',
    no: '06',
    name: 'Packing List',
    thai: 'ใบรายการบรรจุ',
    issuer: 'ผู้ขาย',
    when: 'พร้อม Commercial Invoice',
    purpose: 'บอกจำนวนหีบ น้ำหนัก และขนาดเพื่อการตรวจปล่อย/ขนถ่าย',
    fields: ['เลขที่อ้างอิง CI/PO', 'จำนวน packages ต่อชนิด', 'น้ำหนักสุทธิและน้ำหนักรวม', 'ขนาดต่อหีบ (L×W×H)', 'เครื่องหมายและเลขลำดับ (shipping marks)', 'รายละเอียดบรรจุภัณฑ์'],
    icon: PackageCheck,
    tone: '#0e7490',
  },
  {
    id: 'bl',
    no: '07',
    name: 'Bill of Lading / Air Waybill',
    thai: 'ใบตราส่งสินค้า',
    issuer: 'สายเรือ / สายการบิน หรือ Forwarder',
    when: 'เมื่อขนของขึ้นเรือ/เครื่องบิน',
    purpose: 'หลักฐานการรับสินค้าและเอกสารแสดงสิทธิในสินค้า (B/L)',
    fields: ['ชื่อผู้ส่งและผู้รับตราส่ง', 'ท่าเรือต้นทาง/ปลายทาง', 'รายละเอียดสินค้าและจำนวนตู้/หีบ', 'วันที่จัดส่ง (on board date)', 'ค่า freight prepaid/collect', 'ต้นฉบับ/telex release ตามเงื่อนไข'],
    icon: Ship,
    tone: '#1d4ed8',
  },
  {
    id: 'co',
    no: '08',
    name: 'Certificate of Origin (CO)',
    thai: 'หนังสือรับรองถิ่นกำเนิดสินค้า',
    issuer: 'หน่วยงานที่ได้รับมอบหมาย เช่น กระทรวงพาณิชย์ / หอการค้า',
    when: 'ก่อนส่งมัดจำเอกสารให้ธนาคารหรือผู้นำเข้า',
    purpose: 'พิสูจน์แหล่งกำเนิดและใช้ขออัตราภาษีตาม FTA (Form E, RCEP ฯลฯ)',
    fields: ['ผู้นำเข้า/ผู้ส่งออก', 'รายละเอียดสินค้าและ HS Code', 'เกณฑ์ถิ่นกำเนิด', 'เลขที่ใบแจ้งหนี้และวันที่', 'ตราประทับหน่วยงานผู้ออก', 'แบบฟอร์มให้ตรงกับความตกลงการค้า'],
    icon: FileBadge2,
    tone: '#15803d',
  },
  {
    id: 'inspection',
    no: '09',
    name: 'Inspection Certificate',
    thai: 'ใบรับรองการตรวจสอบ',
    issuer: 'บริษัทตรวจสอบอิสระ เช่น SGS, Bureau Veritas, Intertek หรือผู้ตรวจที่ตกลง',
    when: 'ก่อนปิดยอดชำระหรือก่อนขนส่ง',
    purpose: 'ยืนยันคุณภาพ ปริมาณ และสภาพสินค้าตามสัญญา',
    fields: ['เลขที่รายงานและวันที่ตรวจ', 'วิธีการสุ่มตัวอย่างและมาตรฐาน', 'ผลตรวจเทียบกับสเปก', 'ภาพถ่าย/ซีลตัวอย่าง', 'ชื่อผู้ตรวจและลายเซ็น', 'ขอบเขตความรับผิดชอบของรายงาน'],
    icon: BadgeCheck,
    tone: '#0369a1',
  },
  {
    id: 'insurance',
    no: '10',
    name: 'Insurance Policy / Certificate',
    thai: 'กรมธรรม์/ใบรับรองการประกันภัย',
    issuer: 'บริษัทประกันภัยหรือ broker',
    when: 'เมื่อเงื่อนไขเป็น CIF หรือตกลงให้ฝ่ายใดฝ่ายหนึ่งจัดประกัน',
    purpose: 'คุ้มครองความเสียหายของสินค้าระหว่างขนส่ง',
    fields: ['ชื่อผู้เอาประกัน/ผู้รับผลประโยชน์', 'รายละเอียดสินค้าและมูลค่าที่เอาประกัน', 'ความคุ้มครอง (เช่น Institute Cargo Clauses A)', 'เส้นทางและระยะเวลา', 'จำนวนเงินเอาประกันและสกุลเงิน', 'เลขที่ B/L/Invoice อ้างอิง'],
    icon: ShieldCheck,
    tone: '#6d28d9',
  },
];

export interface PaymentTerm {
  term: string;
  buyerRisk: string;
  sellerRisk: string;
  fit: string;
  advice: string;
  level: 'best-seller' | 'balanced' | 'risky-seller' | 'risky-buyer';
}

export const paymentTerms: PaymentTerm[] = [
  {
    term: '100% T/T ล่วงหน้า',
    buyerRisk: 'สูงมาก — จ่ายก่อนไม่เห็นสินค้า',
    sellerRisk: 'ต่ำที่สุด',
    fit: 'ออเดอร์เล็ก/ตัวอย่าง/ลูกค้าใหม่ที่ไว้ใจได้',
    advice: 'ผู้ซื้อต้องตรวจซัพพลายเออร์หนักเป็นพิเศษ; หากเป็นผู้ขาย อย่าเพิ่งถือว่าได้ดีลจนกว่าจะส่งมอบตรงสเปก',
    level: 'best-seller',
  },
  {
    term: '30% มัดจำ + 70% ก่อนส่งหรือเทียบ B/L copy',
    buyerRisk: 'ปานกลาง',
    sellerRisk: 'ปานกลาง',
    fit: 'สินค้าผลิตตามสั่ง/ออเดอร์ทดลอง',
    advice: 'ควรมี Pre-shipment Inspection และปล่อยเงินเมื่อเห็นหลักฐานการส่งมอบ; ระบุบัญชี beneficiary ให้ชัด',
    level: 'balanced',
  },
  {
    term: 'L/C at sight (irrevocable)',
    buyerRisk: 'ต่ำ–ปานกลาง (มีค่าธรรมเนียมธนาคาร)',
    sellerRisk: 'ต่ำ–ปานกลาง หากตรวจเอกสารและธนาคารผู้ออกได้',
    fit: 'ออเดอร์มูลค่าสูง เช่น 1 ตู้ขึ้นไป เกษตร/เครื่องจักร/โซลาร์',
    advice: 'ตรวจร่าง L/C ก่อนเปิด ระวัง soft clause, เอกสารไม่ตรง และวันหมดอายุ; ใช้ธนาคารที่ยอมรับได้',
    level: 'balanced',
  },
  {
    term: 'D/P (Documents against Payment)',
    buyerRisk: 'ต่ำ–ปานกลาง',
    sellerRisk: 'สูง — สินค้าถึงท่าแล้วผู้ซื้ออาจไม่จ่าย',
    fit: 'ตลาดที่คุ้นเคยและสินค้าขายต่อได้ง่าย',
    advice: 'ไม่เหมาะกับสินค้าเฉพาะเจาะจงหรือลูกค้าใหม่โดยไม่มีประวัติ',
    level: 'risky-seller',
  },
  {
    term: 'D/A หรือ Open Account',
    buyerRisk: 'ต่ำที่สุด',
    sellerRisk: 'สูงมาก — ขายก่อนรับเงิน',
    fit: 'ลูกค้าประจำที่มีวงเงินสินเชื่อและประวัติชำระชัดเจน',
    advice: 'หากจำเป็นให้ซื้อประกันสินเชื่อการค้า (trade credit insurance) และกำหนดวงเงินต่อลูกค้า',
    level: 'risky-seller',
  },
];

export interface Incoterm {
  code: string;
  name: string;
  seller: string;
  bestFor: string;
  watch: string;
}

export const incoterms: Incoterm[] = [
  {
    code: 'EXW',
    name: 'Ex Works',
    seller: 'ส่งมอบที่โรงงานผู้ขายเท่านั้น',
    bestFor: 'ผู้ซื้อที่มี Forwarder ในประเทศผู้ขายและจัดการทั้งหมดเอง',
    watch: 'ผู้ซื้อรับความเสี่ยงตั้งแต่หน้าประตูโรงงาน รวมพิธีศุลกากรส่งออก',
  },
  {
    code: 'FOB',
    name: 'Free On Board',
    seller: 'ส่งของขึ้นเรือ ณ ท่าเรือต้นทางที่ระบุ',
    bestFor: 'การขนส่งทางเรือที่ผู้ซื้อต้องการควบคุมค่าขนส่งและประกันเอง',
    watch: 'ระบุท่าเรือต้นทางให้ชัด และเช็กค่า THC/ค่าเอกสารว่าใครจ่าย',
  },
  {
    code: 'CFR',
    name: 'Cost and Freight',
    seller: 'จ่ายค่าสินค้าและค่าขนส่งถึงท่าเรือปลายทาง',
    bestFor: 'ผู้ขายได้อัตราค่าขนส่งดีและผู้ซื้อจัดประกันเอง',
    watch: 'ความเสี่ยงโอนเมื่อขึ้นเรือต้นทาง ไม่ใช่ถึงปลายทาง — ผู้ซื้อต้องทำประกันเอง',
  },
  {
    code: 'CIF',
    name: 'Cost, Insurance and Freight',
    seller: 'จ่ายค่าสินค้า ค่าขนส่ง และประกันภัยขั้นต่ำถึงท่าเรือปลายทาง',
    bestFor: 'ผู้ซื้อใหม่ที่ต้องการความคุ้มครองพื้นฐานและราคารวม',
    watch: 'ประกันขั้นต่ำตาม ICC (C) อาจไม่ครอบคลุมทุกความเสี่ยง — ตกลงความคุ้มครองเพิ่มได้',
  },
  {
    code: 'DAP',
    name: 'Delivered at Place',
    seller: 'ส่งของถึงสถานที่ปลายทางที่ระบุ พร้อมขนถ่าย',
    bestFor: 'ลูกค้าที่ต้องการความสะดวกถึงประตูคลัง',
    watch: 'ผู้นำเข้ายังต้องจัดการศุลกากรขาเข้าและภาษีเอง',
  },
  {
    code: 'DDP',
    name: 'Delivered Duty Paid',
    seller: 'ส่งถึงมือรวมพิธีศุลกากรและภาษีนำเข้า',
    bestFor: 'สินค้าพัสดุ/อีคอมเมิร์ซ หรือลูกค้าที่ต้องการราคารวมสุด',
    watch: 'ผู้ขายรับความเสี่ยงและภาระภาษีสูงสุด — ต้องคำนวณภาษีและข้อกำหนดนำเข้าให้แม่นก่อนเสนอราคา',
  },
];

export interface NegotiationStep {
  no: string;
  title: string;
  icon: LucideIcon;
  detail: string;
  action: string;
}

export const negotiationSteps: NegotiationStep[] = [
  {
    no: '01',
    title: 'เตรียมข้อมูลและทางเลือกสำรอง (BATNA)',
    icon: Target,
    detail: 'กำหนดราคาเป้าหมาย ราคาต่ำสุดที่รับได้ และซัพพลายเออร์/ผู้ซื้อทางเลือกอย่างน้อย 2 ราย ก่อนเริ่มคุย อย่าให้คู่ค้ารู้ว่าคุณจนทาง',
    action: 'เขียน 3 ตัวเลข: target price, walk-away price, opening offer',
  },
  {
    no: '02',
    title: 'เปิดด้วยคุณค่า ไม่ใช่แค่ราคา',
    icon: Anchor,
    detail: 'เสนอความชัดเจน: สเปกที่ตรง ความสม่ำเสมอ เอกสารครบ การตอบสนองเร็ว และความเสี่ยงที่ลดลงสำหรับอีกฝ่าย จากนั้นจึงเสนอราคา',
    action: 'ใช้ประโยค: “We can meet your spec at USD X, including Y and Z.”',
  },
  {
    no: '03',
    title: 'แลก concessions อย่างมีเงื่อนไข',
    icon: Scale,
    detail: 'ทุกครั้งที่ลดราคา ให้ขอสิ่งที่ตอบแทน: เพิ่มปริมาณ, เปลี่ยนเป็น L/C at sight, ยืดเวลาผลิต, ลูกค้าออกค่าตรวจ หรือสัญญาซื้อประจำ',
    action: 'พูดว่า “If you can confirm [X], we can review the price to [Y].”',
  },
  {
    no: '04',
    title: 'จัดการข้อโต้แย้งด้วยข้อมูล',
    icon: MessageSquareText,
    detail: 'ราคาสูง → แยกต้นทุนและคุณภาพให้เห็น; ไม่ไว้ใจ → เสนอวิดีโอโรงงาน/ตัวอย่าง/ตรวจก่อนส่ง; รอเปรียบเทียบ → ให้วันหมดอายุราคาและตัวเลือกทดลอง',
    action: 'ตอบด้วยหลักฐาน ไม่ใช่การลดราคาทันที',
  },
  {
    no: '05',
    title: 'ตกลงเงื่อนไขชำระและหลักประกัน',
    icon: Wallet,
    detail: 'เลือก L/C at sight หรือ 30/70 T/T พร้อมหลักฐานการส่งมอบ หลีกเลี่ยง 100% ล่วงหน้าโดยไม่มีหลักประกัน และตรวจบัญชี beneficiary ให้ตรงชื่อนิติบุคคล',
    action: 'ระบุในสัญญา: เงินมัดจำ, เงื่อนไขปล่อยเงิน, เอกสารที่ต้องมี',
  },
  {
    no: '06',
    title: 'ปิดด้วยออเดอร์ทดลองและกำหนดเวลาชัด',
    icon: Handshake,
    detail: 'หากผู้ซื้อลังเล เสนอทดลองล็อตเล็กเพื่อพิสูจน์คุณภาพและเวลา แล้วกำหนดวันตรวจรับ/ส่งมอบที่ชัดเจน พร้อมใบเสนอราคามีวันหมดอายุ',
    action: 'ใช้ประโยค: “Let’s start with a trial order — if quality and delivery are on spec, we scale from the next order.”',
  },
  {
    no: '07',
    title: 'ติดตามผลและสร้างความสัมพันธ์ระยะยาว',
    icon: Timer,
    detail: 'ส่งสรุปประชุม เอกสาร และกำหนดการถัดไปภายใน 24 ชม. ติดตามอย่างสุภาพ 2 ครั้ง (วันที่ 3 และ 7) จากนั้นบันทึกเหตุผลและนัดติดต่อใหม่ใน 30–60 วัน',
    action: 'บันทึกทุกดีลใน Pipeline และตั้งเตือนติดตามครั้งถัดไป',
  },
];

export const negotiationLevers = [
  ['ราคาต่อหน่วย', 'ปริมาณมากขึ้น / สัญญาระยะยาว / ชำระเร็วขึ้น'],
  ['เวลาผลิต', 'วางมัดจำเร็วขึ้น / ยอมรับการจัดส่งบางส่วน'],
  ['เงื่อนไขชำระ', 'L/C at sight แทน Open Account / เพิ่มเงินมัดจำ'],
  ['ค่าขนส่ง', 'รวมหลายออเดอร์ในตู้เดียว / เปลี่ยนท่าเรือ / FOB แทน CIF'],
  ['การรับประกัน', 'ขยายเวลาแลกกับการซื้ออะไหล่ประจำ'],
  ['สิทธิพิเศษ', 'พื้นที่จำหน่าย / โปรโมชันร่วม / แบรนด์ร่วม'],
];

export const tradeIcons = { Banknote, Landmark, FileBadge2, ReceiptText };
