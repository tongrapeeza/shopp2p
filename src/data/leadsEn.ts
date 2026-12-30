import type { Lead } from './leads';

export interface LeadEnCopy {
  summary: string;
  requirementHighlights: string[];
  diligence: string[];
  riskFlags: string[];
  buyerNameNote: string;
  verificationNote: string;
}

/** English copy for the Thai-authored lead content. Source facts are identical to leads.ts. */
export const leadsEn: Record<string, LeadEnCopy> = {
  'uae-pulses-1343973': {
    summary:
      'A buyer in the UAE needs red lentils and chickpeas for wholesale trade: one 20-ft container, payment by L/C, CIF/FOB quotes requested. A practical single-container entry point with repeat-order potential.',
    requirementHighlights: [
      'Products: Red Lentils (Masoor Dal) and Chickpeas (Kabuli Chana)',
      'Quantity: 1 × 20-ft container',
      'Trade terms: CIF / FOB · Payment: L/C',
      'Packaging: standard packaging',
      'Supplier origin: worldwide · HS 071340',
    ],
    diligence: [
      'Request the legal entity name, registered address and TRN through the platform',
      'Confirm grade, seed size, moisture, foreign matter and packaging before quoting',
      'Ask for the L/C draft from the buyer’s bank and have your bank review it before sourcing',
      'Check UAE import and phytosanitary/label requirements',
    ],
    riskFlags: [
      'No detailed grade, size or packaging specification in the listing',
      'Buyer name and contact details are partially masked on the public page',
      'Multiple suppliers may quote — respond quickly with a precise offer',
    ],
    buyerNameNote: 'The listing does not publish the full company or buyer name on the public page.',
    verificationNote:
      'The platform displays a VERIFIED badge and the listing is still active, but this is not entity verification by ShopP2P.',
  },
  'oman-pulses-1343486': {
    summary:
      'A buyer in Oman is sourcing three pulses for food and production use: one 20-ft container, payment by L/C, FOB/CIF quotes requested. Suitable for suppliers in South and Southeast Asia.',
    requirementHighlights: [
      'Products: Red Lentils (Masoor Dal), Chickpeas (Kabuli Chana), Green Gram (Moong Dal)',
      'Quantity: 1 × 20-ft container',
      'Trade terms: FOB/CIF · Payment: L/C',
      'Packaging: standard packaging',
      'Supplier origin: worldwide · HS 071340',
    ],
    diligence: [
      'Confirm the quantity split and required grade for each pulse',
      'Check whether the buyer accepts a mixed container or requires separate containers by product',
      'Review Oman import, labelling and packaging requirements',
      'Review the L/C terms and document requirements before buying raw material',
    ],
    riskFlags: [
      'Grades and per-product quantities are not specified',
      'Buyer name and contact details are partially masked on the public page',
      'Confirm the buyer accepts product of Thai or regional origin under its import rules',
    ],
    buyerNameNote: 'The listing does not publish the full company or buyer name on the public page.',
    verificationNote:
      'The platform displays a VERIFIED badge and the listing is still active, but this is not entity verification by ShopP2P.',
  },
  'ireland-foam-machine-1341847': {
    summary:
      'A manufacturer in Ireland needs one new PU foam pillow machine for its plant. Power (10 kW) and weight (1,000 kg) are stated; payment by L/C and CIF quotes requested. Best suited to machinery makers in China, Türkiye or Italy.',
    requirementHighlights: [
      'Product: new PU foam pillow machine for a manufacturing plant',
      'Specs: total power 10 kW · machine weight 1,000 kg',
      'Quantity: 1 set',
      'Trade terms: CIF · Payment: L/C',
      'Supplier origin: worldwide · HS 847780',
    ],
    diligence: [
      'Request a technical drawing/spec sheet and a trial-run video or sample part',
      'Confirm EU electrical/CE requirements, air pressure and pneumatic requirements',
      'Quote machine, export packing, freight, insurance and installation/training separately',
      'Review the L/C and warranty/spare-parts terms before production',
    ],
    riskFlags: [
      'The technical specification is brief and needs expansion',
      'High-value equipment with significant freight and installation costs — strengthen buyer KYC and L/C checks',
      'Buyer name and contact details are partially masked on the public page',
    ],
    buyerNameNote: 'The listing does not publish the full company or buyer name on the public page.',
    verificationNote:
      'The platform displays a VERIFIED badge and the listing is still active, but this is not entity verification by ShopP2P.',
  },
  'india-cardamom-1342684': {
    summary:
      'An importer in India needs 8 metric tons of green cardamom, payment by L/C, CIF quotes from worldwide exporters. Suitable for exporters in Guatemala, India, Tanzania or Vietnam.',
    requirementHighlights: [
      'Product: green cardamom for bulk purchase',
      'Quantity: 8 metric tons',
      'Trade terms: CIF · Payment: L/C',
      'Supplier origin: worldwide',
      'HS 090831',
    ],
    diligence: [
      'Confirm pod size (e.g. 6–7 mm or 8 mm+), colour, moisture and foreign matter',
      'Check Indian import requirements and the buyer’s FSSAI registration',
      'Request samples and pesticide-residue/microbiology results from an accepted laboratory',
      'Review L/C terms and delivery schedule before committing freight',
    ],
    riskFlags: [
      'No grade or pod-size standard is specified',
      'India is a major cardamom producer — understand the buyer’s import rationale and price risk',
      'Buyer name and contact details are partially masked on the public page',
    ],
    buyerNameNote: 'The listing does not publish the full company or buyer name on the public page.',
    verificationNote:
      'The platform displays a VERIFIED badge and the listing is still active, but this is not entity verification by ShopP2P.',
  },
  'netherlands-packaging-1343792': {
    summary:
      'A buyer in the Netherlands needs a range of paper and cardboard packaging for one 20-ft container, paid by L/C or T/T, FOB/CIF quotes requested. Suitable for box factories in Southeast Asia that can handle samples and printing.',
    requirementHighlights: [
      'Products: corrugated, kraft, folding carton, rigid, die-cut, shipping, storage, printed and food packaging boxes',
      'Quantity: 1 × 20-ft container',
      'Trade terms: FOB/CIF · Payment: L/C or T/T',
      'Supplier origin: worldwide · HS 481910 (secondary 481920)',
    ],
    diligence: [
      'Request piece count, box dimensions, board type and artwork/printing requirements',
      'Confirm food-contact material standards (for food packaging) and EU packaging rules',
      'Approve a pre-production sample and clarify plate/printing costs',
      'Complete buyer KYC and secure a deposit or L/C before production',
    ],
    riskFlags: [
      'Dimensions, quantities and board grades are not yet specified',
      'Custom-made goods carry cancellation/inventory risk if the buyer does not confirm artwork',
      'Buyer name and contact details are partially masked on the public page',
    ],
    buyerNameNote: 'The listing does not publish the full company or buyer name on the public page.',
    verificationNote:
      'The platform displays a VERIFIED badge and the listing is still active, but this is not entity verification by ShopP2P.',
  },
  'kenya-cashew-freshdi': {
    summary:
      'A buyer in Kenya needs 100 kg of cashew nuts at a target of USD 26/kg, FOB Nairobi, paid via PayPal. Best treated as a small trial order to build a track record before discussing repeat volumes.',
    requirementHighlights: [
      'Product: cashew nuts',
      'Quantity: 100 kg',
      'Target price: USD 26 / kg',
      'Trade terms: FOB Nairobi · Payment: PayPal',
      'Buyer requests catalogue/certificates and lead time',
    ],
    diligence: [
      'Confirm quality: W240/W320 grade, moisture, broken %, packaging and shelf life',
      'Check PayPal fees and chargeback risk before shipping',
      'Check Kenyan food-import requirements and certificates required by the importer',
      'Start with a paid sample or small lot and secure payment before dispatch',
    ],
    riskFlags: [
      'Small order value (about USD 2,600) — freight per unit may be high',
      'Grade and quality standard are not specified',
      'PayPal payment carries fees and dispute risk',
    ],
    buyerNameNote: 'The buyer name shown publicly on Freshdi (not a company name).',
    verificationNote:
      'Freshdi displays Confirmed and Verification Level 2, but this listing has no supplier reviews and is not entity verification by ShopP2P.',
  },
  'saudi-solar-1338832': {
    summary:
      'A buyer in Saudi Arabia needs mono/poly solar panels, including TOPCon or bifacial modules, for one 20-ft container. Payment by L/C and CIF quotes from worldwide suppliers.',
    requirementHighlights: [
      'Products: monocrystalline / polycrystalline solar panels (e.g. TOPCon, bifacial)',
      'Materials: silicon solar cells, tempered glass, aluminium frame',
      'Quantity: 1 × 20-ft container',
      'Trade terms: CIF · Payment: L/C',
      'Supplier origin: worldwide · HS 854143',
    ],
    diligence: [
      'Confirm watts per panel, efficiency, tier and number of panels per container',
      'Request IEC 61215/61730, CE and the SASO/SABER documents required for Saudi Arabia',
      'Check whether the manufacturer is BloombergNEF Tier 1 and request datasheets/warranty',
      'Review the L/C and inspection terms before paying any deposit',
    ],
    riskFlags: [
      'Wattage, efficiency and panel count are not specified',
      'Saudi Arabia has SASO/SABER requirements and intense price competition',
      'Buyer name and contact details are partially masked on the public page',
    ],
    buyerNameNote: 'The listing does not publish the full company or buyer name on the public page.',
    verificationNote:
      'The platform displays a VERIFIED badge and the listing is still active, but this is not entity verification by ShopP2P.',
  },
  'canada-packaging-1336047': {
    summary:
      'A buyer in Canada needs paper packaging for food, agricultural and cosmetic products: one 20-ft container, payment by bank transfer, FOB/CIF quotes requested, email contact only.',
    requirementHighlights: [
      'Products: food, agricultural and cosmetic packaging boxes',
      'Quantity: 1 × 20-ft container',
      'Trade terms: FOB/CIF · Payment: bank transfer',
      'Supplier origin: worldwide',
      'Note: listing says “Contact via email only” · HS 392390',
    ],
    diligence: [
      'Request the contact email and product details through the platform first',
      'Confirm material (paper vs plastic) — HS 392390 usually indicates plastics',
      'Check Canadian food packaging rules (CFIA) and English/French labelling requirements',
      'Avoid unprotected bank transfers — agree a deposit and verify the beneficiary account',
    ],
    riskFlags: [
      'HS code (392390) does not clearly match “Paper Packaging”',
      'Sizes, quantities, material and printing requirements are not specified',
      'Listing is older than the top opportunities and payment is by bank transfer',
    ],
    buyerNameNote: 'The listing does not publish the full company or buyer name on the public page.',
    verificationNote:
      'The platform displays a VERIFIED badge and the listing is still active, but this is not entity verification by ShopP2P.',
  },
  'malaysia-solar-1336268': {
    summary:
      'A buyer in Malaysia needs 10,000 Grade B solar panels (mono, poly or bifacial), payment by L/C, FOB/CIF quotes requested. Suitable for traders in secondary-market panels, but quality expectations and certification must be managed.',
    requirementHighlights: [
      'Product: solar panels — Grade B (secondary / non-A grade)',
      'Types: monocrystalline, polycrystalline, bifacial',
      'Quantity: 10,000 units',
      'Trade terms: FOB/CIF · Payment: L/C',
      'Supplier origin: worldwide · HS 854143',
    ],
    diligence: [
      'Confirm the buyer’s definition of Grade B: micro-cracks, power tolerance, visual defects and warranty',
      'Request sample test reports and the minimum acceptable watts per panel',
      'Check Malaysian import requirements (SIRIM/Energy Commission) for locally sold panels',
      'Specify packing, pre-shipment testing and claims terms in the contract',
    ],
    riskFlags: [
      'Grade B / non-A panels carry quality and warranty risk',
      '10,000 units require significant working capital and storage',
      'Panel wattage and required standards are not specified',
    ],
    buyerNameNote: 'The listing does not publish the full company or buyer name on the public page.',
    verificationNote:
      'The platform displays a VERIFIED badge and the listing is still active, but this is not entity verification by ShopP2P.',
  },
  'china-barley-1343311': {
    summary:
      'A buyer in China needs 50,000–60,000 MT of feed-grade barley, CFR Zhanjiang, L/C at sight. Supplier origins are restricted to Australia, France, Ukraine, Brazil and Canada — not a starter order.',
    requirementHighlights: [
      'Product: feed-grade barley',
      'Specs: test weight ≥ 62.5 kg/hl · moisture ≤ 12.5% · foreign material ≤ 1.5%',
      'Quantity: 50,000–60,000 metric tons',
      'Trade terms: CFR Zhanjiang · Payment: L/C at sight',
      'Supplier origins: Australia, France, Ukraine, Brazil, Canada · HS 100300',
    ],
    diligence: [
      'Confirm whether you can actually source the permitted origins (Thailand is not included)',
      'Assess L/C capacity, bulk-vessel execution and independent quality inspection (SGS/Intertek)',
      'Request GACC registration of the mill/exporter and grain phytosanitary documents for China',
      'Only proceed with a credible international partner and a proven bulk-shipment track record',
    ],
    riskFlags: [
      'Very large volume (50,000–60,000 MT) — unsuitable for SMEs or first-time traders',
      'Restricted supplier origins and Thailand is excluded',
      'Requires substantial working capital and bulk-shipping expertise',
    ],
    buyerNameNote: 'The listing does not publish the full company or buyer name on the public page.',
    verificationNote:
      'The platform displays a VERIFIED badge and the listing is still active, but this is not entity verification by ShopP2P.',
  },
  'us-tuna-freshdi': {
    summary:
      'A listing for 3,000 cartons per month of frozen yellowfin tuna (filtered woodsmoke processing) from a US buyer. The account is unverified (Level 0) and no trade or payment terms are stated — verify thoroughly before investing.',
    requirementHighlights: [
      'Product: frozen yellowfin tuna (Thunnus albacares)',
      'Format: bulk master cartons with net/gross weight indicated',
      'Processing: filtered woodsmoke (standard and filtered options requested)',
      'Quantity: 3,000 cartons per month',
      'Trade/payment terms: not specified',
    ],
    diligence: [
      'Verify the buyer’s identity and any affiliation with Bumble Bee Foods through official company channels, not the listing alone',
      'Check US FDA facility registration, FSVP and NOAA Seafood Import Monitoring Program (SIM)',
      'Request product specs: size/weight per piece, glaze %, histamine, temperature, microbiology and packaging',
      'Agree payment terms and Incoterms (e.g. L/C at sight or deposit + balance before shipment) before sourcing',
    ],
    riskFlags: [
      'Verification Level 0 — not verified',
      'No trade term, target price or payment term is stated',
      'Freshdi notes some information may be AI-collected from public sources',
      'Frozen seafood imports into the US involve high cold-chain and compliance costs',
    ],
    buyerNameNote:
      'This name appears on Freshdi, but the account is Verification Level 0 and it is not confirmed as an official company RFQ.',
    verificationNote:
      'Freshdi labels this a New RFQ with Verification Level 0; the page states information may be collected by AI from public sources, so verify identity before quoting.',
  },
  'togo-charcoal-freshdi': {
    summary:
      'A listing for 18 MT of coconut-shell charcoal briquettes, FOB Lome, payment by L/C. Reviews include an allegation of an upfront tender fee, and the listing is relatively old — avoid unless independently verified.',
    requirementHighlights: [
      'Product: coconut-shell charcoal briquettes, cube 26 mm',
      'Specs: ash content 1.9%–2.3% · full packaging',
      'Quantity: 18 tons',
      'Trade terms: FOB Lome · Payment: L/C',
      'Posted 26 Oct 2026',
    ],
    diligence: [
      'Never pay any tender fee, guarantee, registration or document fee in advance',
      'Verify the legal entity and ensure the beneficiary bank account matches the contract party',
      'Have your bank authenticate the L/C — confirm it is a real, operative instrument',
      'Arrange pre-shipment inspection at origin and use delivery terms that protect you',
    ],
    riskFlags: [
      'A 3 Nov 2026 review alleges an upfront “tender fee” scheme promising guaranteed tender results',
      'Overall rating 3.2/5 from 15 reviews (mixed positive and negative)',
      'Listing is about two months old and has no expiry date in the public data',
      'The poster lists many unrelated products and may be an intermediary rather than an end buyer',
    ],
    buyerNameNote: 'The buyer/poster name shown on Freshdi; the spelling at the end of the listing is unclear.',
    verificationNote:
      'Despite Verification Level 3 and Confirmed badges, the review score is low and one review alleges an upfront fee — treat as high risk.',
  },
  'kenya-npk-freshdi': {
    summary:
      'A listing for 1,412 bags (50 kg each) of NPK 16-16-16 fertilizer, CIF Cebu, Philippines. The listing expired on 26 Dec 2026 and a supplier rated it 1/5 as a “Fake buying request” — do not spend time on it.',
    requirementHighlights: [
      'Product: NPK 16-16-16 compound fertilizer',
      'Quantity: 1,412 bags × 50 kg (~70.6 MT)',
      'Trade terms: CIF Cebu Port, Philippines',
      'Buyer requests COA, specifications, capacity, lead time and CIF price',
      'Status: expired 26 Dec 2026',
    ],
    diligence: [
      'Skip this listing unless the buyer returns with verifiable entity details and an L/C',
      'If revisited, request company name, KRA registration and Philippine fertilizer import evidence (FPA licence)',
      'Do not spend money or procure stock before payment security is in place',
    ],
    riskFlags: [
      'Supplier review rated 1.0/5: “Fake buying request”, “No response”, “Unprofessional behavior”',
      'Listing has expired (26 Dec 2026)',
      'No payment terms specified and the buyer is in a different country from the destination',
    ],
    buyerNameNote: 'The buyer name shown publicly; the buyer country is Kenya while the destination is the Philippines.',
    verificationNote:
      'Although it carries Verification Level 3, the review score is 1.0/5 with a “Fake buying request” comment, and the listing expired on 26 Dec 2026.',
  },
};

export const leadEnContactChannel: Record<string, string> = {
  'uae-pulses-1343973': 'Submit a quotation via the go4WorldBusiness listing or Inquire Now (membership required; direct contact depends on the plan).',
  'oman-pulses-1343486': 'Submit a quotation via the go4WorldBusiness listing or Inquire Now (membership required; direct contact depends on the plan).',
  'ireland-foam-machine-1341847': 'Submit a quotation via the go4WorldBusiness listing or Inquire Now (membership required; direct contact depends on the plan).',
  'india-cardamom-1342684': 'Submit a quotation via the go4WorldBusiness listing or Inquire Now (membership required; direct contact depends on the plan).',
  'netherlands-packaging-1343792': 'Submit a quotation via the go4WorldBusiness listing or Inquire Now (membership required; direct contact depends on the plan).',
  'kenya-cashew-freshdi': 'Use the Send Quotation button on Freshdi (account required; the buyer does not allow direct contact details to be shared).',
  'saudi-solar-1338832': 'Submit a quotation via the go4WorldBusiness listing or Inquire Now (membership required; direct contact depends on the plan).',
  'canada-packaging-1336047': 'Send a message via the go4WorldBusiness listing (account required) and request the buyer’s email, as the listing asks for email-only contact.',
  'malaysia-solar-1336268': 'Submit a quotation via the go4WorldBusiness listing or Inquire Now (membership required; direct contact depends on the plan).',
  'china-barley-1343311': 'Submit a quotation via the go4WorldBusiness listing or Inquire Now (membership required; direct contact depends on the plan).',
  'us-tuna-freshdi': 'Use Send Quotation on Freshdi (account required) — verify the buyer’s identity independently before any transaction.',
  'togo-charcoal-freshdi': 'Send Quotation on Freshdi (account required); share minimal information and never pay any upfront fee.',
  'kenya-npk-freshdi': 'Not recommended for outreach at this time — the listing expired and has a strong negative review.',
};

const categoryTh: Record<string, string> = {
  agriculture: 'เกษตรและอาหาร',
  machinery: 'เครื่องจักรและอุปกรณ์',
  packaging: 'บรรจุภัณฑ์และการพิมพ์',
  energy: 'พลังงานและโซลาร์',
  seafood: 'อาหารทะเลและเพาะเลี้ยง',
};

/** Returns a lead with its text fields localized for the active UI language. */
export function localizeLead(lead: Lead, lang: 'th' | 'en'): Lead {
  const localized: Lead = { ...lead };

  if (lang === 'th') {
    if (lead.buyerName.startsWith('Protected by platform')) {
      const masked = lead.buyerName.split('shown as')[1]?.trim() || '';
      localized.buyerName = `ถูกปกปิดโดยแพลตฟอร์ม — แสดงเป็น ${masked}`;
    } else if (lead.buyerName.startsWith('BUMBLE BEE FOODS')) {
      localized.buyerName = 'BUMBLE BEE FOODS, LLC (ตามที่แสดงบนประกาศ)';
    }
    localized.categoryLabel = categoryTh[lead.category] || lead.categoryLabel;
    return localized;
  }

  const en = leadsEn[lead.id];
  if (en) {
    localized.summary = en.summary;
    localized.requirementHighlights = en.requirementHighlights;
    localized.diligence = en.diligence;
    localized.riskFlags = en.riskFlags;
    localized.buyerNameNote = en.buyerNameNote;
    localized.verificationNote = en.verificationNote;
  }
  localized.quantityNote = '';
  if (lead.buyerName.startsWith('Protected by platform')) {
    const masked = lead.buyerName.split('shown as')[1]?.trim() || '';
    localized.buyerName = `Protected by platform — shown as ${masked}`;
  } else if (lead.buyerName.startsWith('BUMBLE BEE FOODS')) {
    localized.buyerName = 'BUMBLE BEE FOODS, LLC (as shown on listing)';
  } else if (lead.buyerName.startsWith('Zariah Liam')) {
    localized.buyerName = 'Zariah Liam (name shown on listing)';
  } else if (lead.buyerName.startsWith('Cosmas')) {
    localized.buyerName = 'Cosmas (name shown on listing)';
  }
  if (/แสดงบางส่วน/.test(lead.contactPerson)) {
    const name = lead.contactPerson.split('(')[0].trim();
    localized.contactPerson = `${name} (partially shown on listing)`;
  } else if (lead.contactPerson.startsWith('ไม่เปิดเผย')) {
    localized.contactPerson = 'Not disclosed (the listing does not allow contact details to be shared)';
  } else if (/ชื่อที่แสดง/.test(lead.contactPerson)) {
    const name = lead.contactPerson.split('(')[0].trim();
    localized.contactPerson = `${name} (name shown on listing)`;
  }
  localized.email = /ไม่เปิดเผย/.test(lead.email) ? 'Not publicly disclosed' : lead.email;
  localized.phone = /ไม่เปิดเผย|ไม่แสดง/.test(lead.phone)
    ? lead.sourceName === 'Freshdi'
      ? "Freshdi shows 'Verified Phone Contact', but the number is not public on this page."
      : 'Not publicly disclosed'
    : lead.phone;
  localized.website = /ไม่เปิดเผย/.test(lead.website) ? 'Not disclosed on the listing' : lead.website;
  localized.contactChannel = leadEnContactChannel[lead.id] || lead.contactChannel;
  return localized;
}
