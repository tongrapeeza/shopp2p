import type { Lang } from '../i18n';
import {
  categoryBlocks,
  heroCategories,
  hotItems,
  quickTiles,
  serviceCards,
  tradeShows,
  trendingProducts,
  type CategoryBlock,
  type HotItem,
  type ServiceCard,
  type TradeShow,
} from './catalog';

const th = {
  hero: [
    'เครื่องจักรการผลิตและแปรรูป',
    'ก่อสร้างและตกแต่ง',
    'ยานพาหนะและขนส่ง',
    'อิเล็กทรอนิกส์ผู้บริโภค',
    'สินค้าอุปโภคและอุตสาหกรรมเบา',
    'เกษตรและอาหาร',
    'สุขภาพและเวชภัณฑ์',
    'บรรจุภัณฑ์และการพิมพ์',
  ],
  quick: [
    ['บริการซื้อขายปลอดภัย', 'คุ้มครองการชำระเงินและซัพพลายเออร์ที่ตรวจสอบแล้ว'],
    ['SMART EXPO', 'ค้นพบสินค้าใหม่และงานแสดงสินค้า'],
    ['โรงงานชั้นนำ', 'พาร์ตเนอร์ผู้ผลิตที่ผ่านการตรวจประเมิน'],
    ['ซัพพลายเออร์คัดสรร', 'คัดสรรแหล่งจัดหาสำหรับ RFQ ที่ใช้งานอยู่'],
  ],
  trending: [
    'ชิ้นส่วนยานยนต์',
    'เครื่องจักรแปรรูปโลหะ',
    'ปั๊มและอุปกรณ์สุญญากาศ',
    'เครื่องจักรก่อสร้างและวิศวกรรม',
    'ตลาดอี้หวู',
    'ของขวัญและเทศกาล',
    'ก่อสร้างและตกแต่ง',
    'เครื่องเขียนสำนักงาน',
    'รถโดยสาร',
    'อิเล็กทรอนิกส์ผู้บริโภค',
    'ของใช้สัตว์เลี้ยง',
    'แฟชั่นและเครื่องประดับ',
  ],
  blocks: [
    {
      title: 'เครื่องจักรการผลิตและแปรรูป',
      blurb: 'สายการผลิต เครื่องจักรในโรงงาน และอุปกรณ์สำคัญจากผู้ผลิตที่ผ่านการตรวจสอบ',
      items: ['รถขุด', 'รถแทรกเตอร์การเกษตร', 'เครื่องจักรจีน', 'เครื่อง CNC', 'เครื่องตัด', 'ตู้ฟักไข่', 'เครื่องเลเซอร์', 'เครื่องสีข้าว'],
    },
    {
      title: 'ก่อสร้างและตกแต่ง',
      blurb: 'วัสดุก่อสร้าง โครงสร้างสำเร็จรูป และสินค้าตกแต่งสำหรับโครงการทุกขนาด',
      items: ['ตะแกรงลวด', 'บ้านสำเร็จรูป', 'บ้านตู้คอนเทนเนอร์', 'ไม้เทียม WPC', 'อ่างอาบน้ำ', 'อ่างล้างจาน', 'ฮาร์ดแวร์ประตู', 'รั้ว'],
    },
    {
      title: 'ยานพาหนะและขนส่ง',
      blurb: 'ยานพาหนะเพื่อการพาณิชย์ รถสองล้อ และอุปกรณ์โลจิสติกส์สำหรับผู้ซื้อ fleet',
      items: ['รถยก', 'รถพยาบาล', 'จักรยานไฟฟ้า', 'รถบัสชมเมือง', 'มอเตอร์ไซค์', 'กรงจัดเก็บ', 'รถขายอาหาร', 'รถสามล้อไฟฟ้า'],
    },
  ],
  services: [
    {
      title: 'จัดหาจากศูนย์กลางอุตสาหกรรม',
      blurb: 'โรงงานที่ตรวจสอบแล้ว ราคารวมกลุ่ม และการรวมขนส่งจากคลัสเตอร์ชั้นนำของเอเชีย',
      stat: 'โรงงานตรวจประเมิน 3,800+ แห่ง',
      links: ['ไฟและก่อสร้าง', 'เกษตรและวัตถุดิบ', 'สินค้าอุปโภค'],
    },
    {
      title: 'สินค้ารางวัล MEI Awards',
      blurb: 'คัดสรรสินค้าจากผู้ผลิตที่ได้รับรางวัลด้านคุณภาพโดยบรรณาธิการจัดหาของเรา',
      stat: 'สินค้ารางวัล 420+ รายการ',
      links: ['อิเล็กทรอนิกส์และพลังงาน', 'เครื่องจักร', 'สินค้าผู้บริโภค'],
    },
    {
      title: 'ปรับแต่งสินค้าของคุณ',
      blurb: 'Private label บรรจุภัณฑ์ OEM และการปรับแต่งล็อตเล็กพร้อมตรวจสอบตัวอย่าง',
      stat: 'ประสานตัวอย่างภายใน 48 ชม.',
      links: ['เสื้อผ้าและงานพิมพ์', 'บรรจุภัณฑ์', 'กล่องของขวัญ'],
    },
    {
      title: 'SMART EXPO',
      blurb: 'พบซัพพลายเออร์ที่เชื่อถือได้ทั้งออนไลน์และในงานแสดงสินค้าระดับนานาชาติ',
      stat: 'คณะเดินทางทางการค้า 12 คณะ/ปี',
      links: ['อิเล็กทรอนิกส์', 'ขนส่ง', 'ความปลอดภัยและพลังงาน'],
    },
  ],
  shows: [
    { date: '27–29 พ.ค. 2027', location: 'หางโจว จีน', tag: 'หุ่นยนต์' },
    { date: '20–22 พ.ค. 2027', location: 'เซี่ยงไฮ้ จีน', tag: 'ตัวยึด' },
    { date: '17–19 มี.ค. 2027', location: 'โซล เกาหลีใต้', tag: 'ความปลอดภัย' },
  ],
  hot: [
    ['เฟอร์นิเจอร์', ['เฟอร์นิเจอร์บ้าน', 'เฟอร์นิเจอร์เชิงพาณิชย์', 'เฟอร์นิเจอร์กลางแจ้ง', 'ชิ้นส่วนเฟอร์นิเจอร์']],
    ['เสื้อผ้าและเครื่องแต่งกาย', ['เสื้อผ้าสุภาพสตรี', 'เสื้อผ้าสุภาพบุรุษ', 'ชุดชั้นในและชุดนอน', 'ชุดกีฬาและโยคะ']],
    ['ชิ้นส่วนและอุปกรณ์ยานยนต์', ['ชิ้นส่วนเครื่องยนต์', 'ชิ้นส่วนตัวถัง', 'อะไหล่ไฟฟ้า', 'ระบบช่วงล่างและพวงมาลัย']],
    ['กระเป๋า กล่อง และสัมภาระ', ['กระเป๋าช้อปปิ้ง', 'กระเป๋ากระดาษ', 'กระเป๋าเดินทาง', 'กระเป๋าสตางค์']],
    ['ผลิตภัณฑ์คอมพิวเตอร์', ['อุปกรณ์เสริมแล็ปท็อป', 'ชิ้นส่วนคอมพิวเตอร์', 'อุปกรณ์เครือข่าย', 'อุปกรณ์เสริมแท็บเล็ต']],
    ['อิเล็กทรอนิกส์ผู้บริโภค', ['หูฟัง', 'ลำโพงพกพา', 'สมาร์ตวอตช์', 'กล้องและโดรน']],
  ],
};

export interface CatalogCopy {
  heroCategories: typeof heroCategories;
  quickTiles: typeof quickTiles;
  trendingProducts: typeof trendingProducts;
  categoryBlocks: CategoryBlock[];
  serviceCards: ServiceCard[];
  tradeShows: TradeShow[];
  hotItems: HotItem[];
}

export function getCatalog(lang: Lang): CatalogCopy {
  if (lang === 'en') {
    return { heroCategories, quickTiles, trendingProducts, categoryBlocks, serviceCards, tradeShows, hotItems };
  }

  return {
    heroCategories: heroCategories.map((c, i) => ({ ...c, label: th.hero[i] || c.label })),
    quickTiles: quickTiles.map((q, i) => ({ ...q, title: th.quick[i]?.[0] || q.title, sub: th.quick[i]?.[1] || q.sub })),
    trendingProducts: trendingProducts.map((t, i) => ({ ...t, name: th.trending[i] || t.name })),
    categoryBlocks: categoryBlocks.map((b, bi) => ({
      ...b,
      title: th.blocks[bi]?.title || b.title,
      blurb: th.blocks[bi]?.blurb || b.blurb,
      items: b.items.map((item, ii) => ({ ...item, name: th.blocks[bi]?.items[ii] || item.name })),
    })),
    serviceCards: serviceCards.map((s, i) => ({
      ...s,
      title: th.services[i]?.title || s.title,
      blurb: th.services[i]?.blurb || s.blurb,
      stat: th.services[i]?.stat || s.stat,
      links: s.links.map((l, li) => ({ ...l, label: th.services[i]?.links[li] || l.label })),
    })),
    tradeShows: tradeShows.map((s, i) => ({
      ...s,
      date: th.shows[i]?.date || s.date,
      location: th.shows[i]?.location || s.location,
      tag: th.shows[i]?.tag || s.tag,
    })),
    hotItems: hotItems.map((h, i) => {
      const entry = th.hot[i] as [string, string[]] | undefined;
      return {
        ...h,
        title: entry?.[0] || h.title,
        links: entry?.[1] || h.links,
      };
    }),
  };
}
