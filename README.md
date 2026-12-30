# ShopP2P — Global B2B Sourcing & Buyer Leads

เว็บไซต์ต้นแบบ (demo) สำหรับธุรกิจซื้อขายสินค้าระหว่างประเทศ ตามโครงสร้างหน้าแรกของต้นแบบที่แนบมา (Made-in-China.com) แต่ใช้แบรนด์และองค์ประกอบของตัวเอง พร้อมเครื่องมือทำงานจริงสำหรับบทบาท Trading / Sourcing Agent:

1. **Home** — หน้าแรกตามต้นแบบ: hero search, categories, trending products, 3 หมวดสินค้า, Easy Sourcing, Secured Trading Service, Sourcing Solutions, Trade Shows, Hot Items, footer
2. **Buyer Leads** — ตารางประกาศความต้องการซื้อ 13 รายการ คัดจากประกาศสาธารณะจริง พร้อมคะแนนโอกาส ลิงก์แหล่งที่มา วันที่ค้นหา วิเคราะห์ความเสี่ยง และปุ่มบันทึก Pipeline
3. **Supplier Discovery** — แพลตฟอร์มค้นหาซัพพลายเออร์ 10 แห่ง, sourcing brief 8 กลุ่มสินค้า (คลัสเตอร์แหล่งผลิต เอกสาร และ QC), ขั้นตอนคัดเลือก 7 ขั้น, เช็กลิสต์ตรวจโรงงาน และเทมเพลต RFQ ซัพพลายเออร์
4. **Trade Desk** — เครื่องคำนวณต้นทุนนำเข้า–ราคาขาย–กำไร–ค่าคอมมิชชัน, ลำดับอีเมลติดต่อ 3 จังหวะ + RFQ ซัพพลายเออร์, แผนเจรจา 7 ขั้น, เอกสารการค้า 10 ฉบับ, เงื่อนไขชำระเงิน และ Incoterms 2020

## เริ่มใช้งาน

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build -> dist/ (base path /shopp2p/)
npm run preview    # preview production build at http://localhost:4173/shopp2p/
```

ต้องใช้ Node.js 20+ (พัฒนาและทดสอบบน Node 26)

## GitHub Pages

- เว็บออนไลน์: **https://tongrapeeza.github.io/shopp2p/**
- Deploy อัตโนมัติด้วย GitHub Actions workflow `.github/workflows/publish.yaml` ทุกครั้งที่ push ไปที่ branch `main` (หรือสั่ง Run workflow ด้วยตนเองในแท็บ Actions)
- ขั้นตอน build: `npm install` → `npm run build` → อัปโหลด `dist/` ขึ้น GitHub Pages
- หลัง build มี `scripts/postbuild.mjs` สร้าง `dist/404.html` (ให้ deep link เช่น `/shopp2p/buyer-leads` ทำงาน) และ `dist/.nojekyll`
- โปรเจกต์ตั้ง `base` เป็น `/shopp2p/` สำหรับ GitHub Pages; หาก deploy บนโดเมนรากหรือโฮสต์อื่นให้ตั้ง `BASE_PATH=/` ตอน build

## โครงสร้างโปรเจกต์

```
src/
  App.tsx                 # routing, global RFQ modal, toast
  AppContext.tsx          # shared app actions
  pages/
    Home.tsx              # หน้าแรกตามต้นแบบ
    BuyerLeads.tsx        # ตารางรายงานผู้ซื้อ + filters + access/method
    Suppliers.tsx         # supplier discovery & verification
    TradeDesk.tsx         # calculator, outreach, negotiation, docs
  components/             # Header, Footer, Logo, Modal, Photo, RfqModal, LeadDetailModal, EmailModal
  data/
    leads.ts              # ข้อมูล lead ที่ตรวจสอบจากแหล่งสาธารณะ (30 ธ.ค. 2026)
    catalog.ts            # หมวดสินค้า/บริการบนหน้าแรก
    suppliers.ts          # แพลตฟอร์ม, sourcing briefs, workflow, red flags
    trade.ts              # เอกสารการค้า, เงื่อนไขชำระ, Incoterms, แผนเจรจา
    asset-credits.json    # แหล่งที่มาของภาพประกอบ
  lib/
    format.ts             # วันที่/ธง/ตัวเลข
    outreach.ts           # เทมเพลตอีเมลภาษาอังกฤษ
  styles/                 # CSS แยกโมดูล + responsive
public/assets/photos/     # ภาพประกอบที่ดาวน์โหลดและ resize แล้ว
scripts/                  # scripts สำหรับดึงภาพและ QA (Playwright/Chrome)
```

## ข้อมูล Buyer Leads

- **วันที่ค้นหา/ตรวจสอบ:** 30 ธันวาคม 2026
- **แหล่งข้อมูล:** หน้าเว็บสาธารณะของ [go4WorldBusiness](https://www.go4worldbusiness.com) (10 รายการ) และ [Freshdi](https://freshdi.com) (3 รายการ)
- **หลักการ:** ทุกแถวมีลิงก์ต้นฉบับ เราไม่แต่งชื่อบริษัท อีเมล เบอร์โทร หรือคำสั่งซื้อ และไม่เติมข้อมูลติดต่อที่ถูกปิดบนแพลตฟอร์ม
- **สถานะ:**
  - Platform verified (10 รายการ) = แพลตฟอร์มติดป้าย VERIFIED / Confirmed / Verification L2–L3 และประกาศยังใช้งานได้ แต่ **ยังต้องทำ KYC ของเราเองก่อนทำสัญญา**
  - Need verification (1 รายการ) = บัญชี Freshdi L0 ไม่มีเงื่อนไขการค้า/ชำระเงิน
  - High risk / expired (2 รายการ) = มีรีวิวกล่าวหาเรื่องค่าธรรมเนียมประมูลล่วงหน้า หรือประกาศหมดอายุและมีรีวิว “Fake buying request”
- **คะแนนโอกาส (0–100):** รวมจาก 5 ด้าน ด้านละ 20 คะแนน — ความชัดเจนของความต้องการ, ความสดใหม่, ความเหมาะกับขนาดออร์เดอร์, ความปลอดภัยการชำระเงิน, ความน่าเชื่อถือ/ความเสี่ยง เป็นเกณฑ์ภายในเพื่อจัดลำดับความสำคัญ ไม่ใช่การรับประกันคำสั่งซื้อ

### ค่าใช้จ่ายในการเข้าถึง (ตรวจสอบเมื่อ 30 ธ.ค. 2026)

| แพลตฟอร์ม | การเข้าถึงสาธารณะ | ค่าใช้จ่าย / ข้อจำกัด |
|---|---|---|
| go4WorldBusiness | ดู Buy Leads ได้ | สมัครฟรี; พรีเมียมเริ่ม **$75/เดือน** (Silver ชำระ 6 เดือนล่วงหน้า **$449**), Gold **$92/เดือน** ($549/6 เดือน), Gold+ **$100/เดือน** ($599/6 เดือน) — ราคาตามหน้า pricing อย่างเป็นทางการ การติดต่อผู้ซื้อขึ้นกับสิทธิ์แพ็กเกจ |
| Freshdi | ดู RFQ ได้ | สมัครฟรี; ต้องส่ง quotation ผ่านแพลตฟอร์ม บางประกาศไม่อนุญาตให้แชร์ข้อมูลติดต่อ; หน้าเว็บสาธารณะไม่แสดงราคาแพ็กเกจ/เครดิตที่ชัดเจน — ตรวจสอบก่อนชำระเงิน |
| Alibaba / Global Sources / Made-in-China / IndiaMART / Europages / Kompass / TradeKey / EC21 | ค้นหาบางส่วนได้ฟรี | การดูข้อมูลติดต่อเต็ม/Respond RFQ/แพ็กเกจซัพพลายเออร์มีค่าใช้จ่ายแตกต่างกันตามแพลตฟอร์มและประเทศ — ตรวจสอบหน้าทางการก่อนสมัคร |

> หมายเหตุ: ราคาและเงื่อนไขของแพลตฟอร์มอาจเปลี่ยนแปลง โปรดตรวจสอบหน้าทางการล่าสุดก่อนชำระเงิน

## ฟีเจอร์ที่ทำงานในเดโม

- **สลับภาษาไทย/อังกฤษได้จากธงมุมขวาบน** (ธงไทย + ธงสหราชอาณาจักร) ทั้งบนเดสก์ท็อปและมือถือ
  - ค่าเริ่มต้นอ่านจากเครื่องผู้ใช้: ถ้าเคยเลือกไว้จะใช้ค่าใน `localStorage` (`shopp2p_lang`) ก่อน; ถ้ายังไม่เคยเลือกจะดูจาก `navigator.languages` / `navigator.language` — locale ขึ้นต้นด้วย `th` แสดงไทย, locale อื่นทั้งหมดแสดงอังกฤษ
  - เปลี่ยนภาษาแล้วข้อความ UI ข้อมูล leads, suppliers, trade desk และ modal เปลี่ยนทันทีโดยไม่รีโหลด; เทมเพลตอีเมลยังเป็นภาษาอังกฤษสำหรับติดต่อคู่ค้าต่างประเทศ
- **ปุ่มปรับขนาดตัวอักษร `A−` / `A` / `A+` อยู่ข้างปุ่มเปลี่ยนภาษา** (มุมขวาบนและในเมนูมือถือ)
  - ค่าเริ่มต้น `A` = root **19px** (ใหญ่กว่าค่าเริ่มต้นเบราว์เซอร์ 16px), `A−` = 17px, `A+` = 21px
  - ทั้งเว็บใช้หน่วย `rem` สำหรับตัวอักษร จึงเปลี่ยนขนาดตัวหนังสือทั้งระบบโดยไม่เปลี่ยนความกว้างเลย์เอาต์หรือรูปภาพ
  - บันทึกค่าที่เลือกใน `localStorage` (`shopp2p_fontsize`)
- ค้นหาในหน้าแรกพร้อม suggestions แล้วส่งต่อไปกรอง Buyer Leads / Supplier briefs
- กรองตามสถานะ หมวด แพลตฟอร์ม และคำค้น; เรียงตามคะแนนหรือวันที่
- เปิดรายละเอียด lead: ข้อมูลติดต่อที่เปิดเผย, เช็กลิสต์ due diligence (บันทึกใน localStorage), คะแนนรายด้าน, ลิงก์ต้นฉบับ
- ร่างอีเมลภาษาอังกฤษ 3 จังหวะ (First contact / Follow-up Day 3 / Day 7) ต่อ lead และคัดลอกได้
- บันทึก Pipeline และ RFQ draft ลง `localStorage` ของเบราว์เซอร์ (ไม่มี backend)
- เครื่องคำนวณต้นทุน: ต้นทุนสินค้า ค่าขนส่ง ประกัน อากร VAT ค่าขนส่งภายใน ค่าธรรมเนียมธนาคาร ค่าคอมมิชชัน และกำไรเป้าหมาย
- เทมเพลต RFQ ซัพพลายเออร์, แผนเจรจา, เอกสารการค้า, ตารางเปรียบเทียบเงื่อนไขชำระเงิน/Incoterms

## ข้อจำกัดและความปลอดภัย

- เว็บไซต์นี้เป็น **เดโมสำหรับวางแผนงาน** ไม่มีระบบรับชำระเงิน ไม่มีเซิร์ฟเวอร์เก็บข้อมูล และไม่ส่งอีเมล/RFQ ออกไปจริง
- ข้อมูลที่กรอกในฟอร์ม RFQ และ Pipeline เก็บใน `localStorage` ของเบราว์เซอร์คุณเท่านั้น
- ไม่มีส่วนเกี่ยวข้องกับ Made-in-China.com, Alibaba, Freshdi, go4WorldBusiness หรือแพลตฟอร์มอื่นที่กล่าวถึง
- ภาพประกอบเป็นภาพอ้างอิงจาก Wikipedia / Wikimedia Commons เพื่อการสาธิตเท่านั้น ดูรายการแหล่งที่มาได้ที่ [`src/data/asset-credits.json`](src/data/asset-credits.json) — ก่อนใช้งานจริงควรตรวจสอบลิขสิทธิ์/แทนที่ด้วยภาพสินค้าของคุณเอง
- ก่อนติดต่อหรือโอนเงิน: ตรวจสอบนิติบุคคล คู่สัญญา เลขบัญชี beneficiary เอกสารศุลกากร และปรึกษาผู้เชี่ยวชาญด้านกฎหมาย/ภาษีของประเทศคุณ

## QA

```bash
node scripts/qa-flows.mjs    # ต้องรัน dev server ที่ 127.0.0.1:5173 ก่อน
node scripts/qa-shots.mjs "/,/buyer-leads,/suppliers,/trade-desk" 1440
```

`qa-flows.mjs` ใช้ Chrome ที่ติดตั้งในเครื่องผ่าน `playwright-core` เพื่อทดสอบ modal, ตัวกรอง, การบันทึก Pipeline, RFQ, เครื่องคำนวณ และตรวจ overflow บนมือถือ (390px)
