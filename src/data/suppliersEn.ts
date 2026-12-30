import {
  CircleDollarSign,
  Factory,
  Landmark,
  Layers,
  PackageCheck,
  ScanSearch,
  Ship,
} from 'lucide-react';
import type { Platform, SupplierNeed, WorkflowStep } from './suppliers';

export const platformsEn: Platform[] = [
  {
    name: 'Alibaba.com',
    url: 'https://www.alibaba.com',
    region: 'Global · China-heavy',
    bestFor: 'Machinery, electronics, packaging, consumer goods, OEM/ODM',
    access: 'Free search · account required for RFQs/chat · Trade Assurance and extra services priced by the supplier',
    caution: 'Factories and traders are mixed together. Check years in business, factory floor area, certificates and ask for a live factory video.',
    tone: '#f97316',
    featured: true,
  },
  {
    name: 'Global Sources',
    url: 'https://www.globalsources.com',
    region: 'Asia · Hong Kong/China',
    bestFor: 'Consumer electronics, gifts, home products, fashion, verified exporters',
    access: 'Free search · some trade-show and sourcing services are chargeable',
    caution: 'Confirm whether the seller is a manufacturer or an agent, and request certifications matching your destination market.',
    tone: '#0ea5e9',
    featured: true,
  },
  {
    name: 'Made-in-China.com',
    url: 'https://www.made-in-china.com',
    region: 'China',
    bestFor: 'Machinery, building materials, vehicles and industrial goods',
    access: 'Free search · supplier/premium packages and factory audit reports are chargeable',
    caution: 'An “Audited Supplier” badge may not cover every product; check the audit scope and expiry date.',
    tone: '#dc2626',
    featured: true,
  },
  {
    name: '1688.com',
    url: 'https://www.1688.com',
    region: 'China domestic',
    bestFor: 'Wholesale prices in China, lower MOQs and lower costs',
    access: 'Needs a China account/agent and a forwarder · most pages are in Chinese',
    caution: 'Not a direct export channel. You need an agent for inspection and consolidation plus tax/customs handling.',
    tone: '#f59e0b',
  },
  {
    name: 'IndiaMART',
    url: 'https://www.indiamart.com',
    region: 'India',
    bestFor: 'Spices, pulses, dried foods, textiles, packaging and spare parts',
    access: 'Free search · sellers may buy lead packages · buyers can request quotes',
    caution: 'Check GST, IEC, FSSAI (food) and always request samples before production.',
    tone: '#16a34a',
  },
  {
    name: 'Europages',
    url: 'https://www.europages.com',
    region: 'Europe',
    bestFor: 'High-quality machinery, food, cosmetics, packaging and engineering services',
    access: 'Free search · contacting some sellers may require registration',
    caution: 'Usually pricier than Asian sources but delivers EU standards; check CE, REACH and EU food rules.',
    tone: '#2563eb',
  },
  {
    name: 'Kompass',
    url: 'https://www.kompass.com',
    region: 'Global · Europe-heavy',
    bestFor: 'Industrial company data, manufacturers and professional distributors',
    access: 'Basic company search is free · in-depth reports/full contact data are paid',
    caution: 'Company data can be outdated; cross-check with the company registry and the supplier’s current website.',
    tone: '#7c3aed',
  },
  {
    name: 'go4WorldBusiness',
    url: 'https://www.go4worldbusiness.com',
    region: 'Global · India-based',
    bestFor: 'Buy leads and supplier directory across Asia, the Middle East and Africa',
    access: 'Free membership · premium plans start at $75/month (verify current pricing before upgrading)',
    caution: 'Use together with our Buyer Leads report and always complete supplier KYC.',
    tone: '#0d9488',
  },
  {
    name: 'Freshdi',
    url: 'https://freshdi.com',
    region: 'Global',
    bestFor: 'RFQs in food, agriculture, chemicals, energy and industrial goods',
    access: 'Free sign-up · confirm fees/credits before paying',
    caution: 'Some information may be AI-collected from public sources; verify the entity and documents every time.',
    tone: '#059669',
  },
  {
    name: 'Thomasnet',
    url: 'https://www.thomasnet.com',
    region: 'North America',
    bestFor: 'Industrial components, spare parts, machinery and US/Canada manufacturers',
    access: 'Free search · registration may be required to contact some suppliers',
    caution: 'Higher cost; best for high-value goods or US buyers wanting nearshore supply.',
    tone: '#475569',
  },
];

export const supplierNeedsEn: SupplierNeed[] = [
  {
    id: 'pulses',
    product: 'Red Lentils, Chickpeas & Green Gram',
    keywords: ['lentil', 'chickpea', 'green gram', 'pulse', 'masoor', 'kabuli'],
    category: 'Agriculture & Food',
    clusters: ['Canada (red/green)', 'Australia', 'India', 'Myanmar', 'Ethiopia', 'Argentina'],
    mustHave: [
      'Phytosanitary Certificate from the exporting country’s agriculture authority',
      'Certificate of Origin',
      'Pesticide-residue and heavy-metal test results from an accepted laboratory',
      'Fumigation certificate (if required by destination) and weight/quality certificates',
    ],
    qc: ['Moisture ≤ 12–13%', 'Foreign matter ≤ 1–2%', 'Broken/split seeds ≤ 2–3%', 'Consistent size and colour', '25/50 kg PP bags or buyer’s packing'],
    proof: 'Request a sealed sample, the latest lab report for the lot and 2–3 years of export history to the same market.',
  },
  {
    id: 'cardamom',
    product: 'Green Cardamom (6–8 mm+)',
    keywords: ['cardamom', 'spice'],
    category: 'Agriculture & Food',
    clusters: ['Guatemala', 'India (Kerala/Tamil Nadu)', 'Tanzania', 'Vietnam', 'Sri Lanka'],
    mustHave: [
      'Phytosanitary Certificate and Certificate of Origin',
      'Pesticide-residue (MRL) test results for the destination market',
      'COA: pod size in mm, moisture, volatile oil, colour',
      'Importer registrations in India (e.g. FSSAI)',
    ],
    qc: ['6–7 mm or 8 mm+ as agreed', 'Uniform vivid green colour', 'Moisture ≤ 10–12%', 'Minimum volatile oil/fragrance', 'Foreign matter and defective pods removed'],
    proof: 'Verify origin and Indian MRL requirements before sourcing; compare samples from 2–3 different lots.',
  },
  {
    id: 'cashew',
    product: 'Cashew Nuts (W240 / W320)',
    keywords: ['cashew', 'nut'],
    category: 'Agriculture & Food',
    clusters: ['Vietnam', 'India', 'Côte d’Ivoire', 'Tanzania', 'Indonesia', 'Brazil'],
    mustHave: [
      'Phytosanitary Certificate and health certificate',
      'Aflatoxin and salmonella test results for the destination market',
      'COA stating grade (W240/W320), moisture, broken % and count/lb',
      'Packaging labels with production and expiry dates',
    ],
    qc: ['Grade and whole-kernel percentage', 'Moisture ≤ 5%', 'No insects, mould or off-odour', 'Random aflatoxin testing', 'Vacuum/nitrogen packing if required'],
    proof: 'Ask for lab certificates and photos of the actual lot; for the US check FDA FSVP and Foreign Supplier Verification requirements.',
  },
  {
    id: 'tuna',
    product: 'Frozen Yellowfin Tuna',
    keywords: ['tuna', 'fish', 'seafood'],
    category: 'Seafood & Aquaculture',
    clusters: ['Ecuador', 'Philippines', 'Indonesia', 'Vietnam', 'Thailand', 'Senegal'],
    mustHave: [
      'Health Certificate and Catch Certificate (where required by the market)',
      'US FDA Food Facility Registration + FSVP (for the US)',
      'NOAA SIMP / fishing traceability documents (for the US)',
      'Histamine, heavy metals (e.g. mercury), microbiology and core-temperature results',
    ],
    qc: ['Correct species: Thunnus albacares', 'Weight per piece and glaze %', 'Temperature ≤ −18°C throughout the chain', 'Processing as specified (standard / filtered woodsmoke)', 'Strong export master cartons'],
    proof: 'Verify the processor’s EU/US FDA approval number and request the latest lot test certificates.',
  },
  {
    id: 'barley',
    product: 'Feed Grade Barley',
    keywords: ['barley', 'grain', 'feed'],
    category: 'Agriculture & Food',
    clusters: ['Australia', 'France', 'Ukraine', 'Brazil', 'Canada', 'Argentina'],
    mustHave: [
      'Phytosanitary Certificate and Certificate of Origin',
      'GACC registration of the mill/exporter for shipments to China',
      'Quality Certificate: test weight, moisture, foreign material',
      'Bulk-vessel documents (charter party / bill of lading) and cargo insurance',
    ],
    qc: ['Test weight ≥ 62.5 kg/hl', 'Moisture ≤ 12.5%', 'Foreign material ≤ 1.5%', 'Mycotoxin/contaminant checks under China rules', 'Temperature and humidity control in transit'],
    proof: 'Check the GACC-registered mill list and bulk-shipment track record; use SGS/Intertek at loading and discharge.',
  },
  {
    id: 'solar',
    product: 'Solar Panels (Mono / Poly / TOPCon)',
    keywords: ['solar', 'panel', 'photovoltaic', 'pv'],
    category: 'Energy & Solar',
    clusters: ['China', 'Vietnam', 'Malaysia', 'Thailand', 'India', 'Türkiye'],
    mustHave: [
      'IEC 61215 and IEC 61730 test reports',
      'CE / UKCA (as applicable) and datasheet with wattage, efficiency and temperature coefficient',
      'SASO/SABER (Saudi Arabia) or destination-country standards',
      'ISO 9001/14001 factory certificates, product and power warranties',
    ],
    qc: ['Flash-test report per batch/pallet', 'EL testing for micro-cracks', 'Power tolerance within ±3–5%', 'Aluminium frame, glass thickness and junction box', 'Confirm Grade A for project work (not Grade B)'],
    proof: 'Check BloombergNEF Tier 1 status if relevant, reference projects and random EL testing from the actual production lot.',
  },
  {
    id: 'foam',
    product: 'PU Foam Pillow Machine',
    keywords: ['foam', 'pillow', 'machine', 'pu'],
    category: 'Machinery & Equipment',
    clusters: ['China (Guangdong/Zhejiang)', 'Türkiye', 'Italy', 'Germany', 'South Korea', 'Taiwan'],
    mustHave: [
      'CE Declaration of Conformity and electrical/pressure documentation',
      'Drawing/spec sheet: 10 kW power, ~1,000 kg weight, hourly capacity',
      'English operation manual, spare-parts list and warranty terms',
      'Installation/commissioning plan (FAT) and operator training',
    ],
    qc: ['Factory Acceptance Test (FAT) before shipment', 'Trial production with video of sample parts', 'Safety guards, PLC and heating system inspection', 'Complete spare-parts kit', 'After-sales response time'],
    proof: 'Ask for 2–3 customer references, factory videos of the machine running and a contract with delivery penalties.',
  },
  {
    id: 'packaging',
    product: 'Paper & Cardboard Packaging',
    keywords: ['packaging', 'box', 'carton', 'kraft', 'paper'],
    category: 'Packaging & Printing',
    clusters: ['Vietnam', 'China', 'Thailand', 'Indonesia', 'Malaysia', 'Türkiye', 'Poland'],
    mustHave: [
      'FSC Chain of Custody (if required) and food-contact material certificates',
      'Artwork proof / dieline and colour specification (Pantone)',
      'Bursting strength, ECT and moisture test reports',
      'EU Packaging & Packaging Waste Regulation / destination labelling requirements',
    ],
    qc: ['Dimensional tolerance ±1–2 mm', 'Board type and thickness match spec', 'Print colour and position match proof', 'Assembly/glue strength', 'Drop/load test with the real product'],
    proof: 'Request a sample with dieline and a test box; check whether printing is in-house or subcontracted.',
  },
];

export const workflowStepsEn: WorkflowStep[] = [
  {
    step: '01',
    title: 'Write a specification every supplier can answer',
    detail:
      'State product, grade, size, packaging, quantity, Incoterms, destination, certificates and required date. Send the same RFQ table to every supplier so you can compare properly.',
    icon: Layers,
  },
  {
    step: '02',
    title: 'Build a longlist of 10–15 suppliers',
    detail:
      'Mix 2–3 platforms, trade shows and referrals from customers or forwarders. Avoid relying on one source or one supplier.',
    icon: ScanSearch,
  },
  {
    step: '03',
    title: 'Screen the legal entity and factory',
    detail:
      'Check business licence, tax ID, export registration, website, factory address, years in business, capacity and that the bank-account name matches the contracting party.',
    icon: Landmark,
  },
  {
    step: '04',
    title: 'Request and compare quotations',
    detail:
      'Compare unit price, MOQ, lead time, payment terms, quote validity, packing, freight and hidden fees in one table.',
    icon: CircleDollarSign,
  },
  {
    step: '05',
    title: 'Order samples and test',
    detail:
      'Seal both sample and counter-sample. For food, chemicals or electricals, use an independent lab and attach results to the contract.',
    icon: PackageCheck,
  },
  {
    step: '06',
    title: 'Audit the factory and call references',
    detail:
      'Ask for a live factory video or commission a full audit. Call 2–3 references and confirm the factory really produces the product rather than being a trading company or empty plant.',
    icon: Factory,
  },
  {
    step: '07',
    title: 'Start with a trial order, then scale',
    detail:
      'Begin with a small lot, require pre-shipment inspection and complete documents before releasing the balance. Track defects and response times before increasing volume.',
    icon: Ship,
  },
];

export const verificationChecksEn = [
  {
    group: 'Legal entity',
    items: [
      'Business licence/registration matches the seller’s name',
      'Tax ID and address match the invoice and contract',
      'Bank-account name matches the contracting legal entity',
      'Sanctions, adverse media and litigation screening',
    ],
  },
  {
    group: 'Factory & product',
    items: [
      'Live factory video or physical audit',
      'ISO/CE/FDA/HACCP/FSC certificates valid and in scope',
      'Independent laboratory test results',
      'Capacity and lead time sufficient for the order',
    ],
  },
  {
    group: 'Trade & documents',
    items: [
      'Quotation has a number, issue date and expiry date',
      'Payment terms are not overly risky (avoid 100% advance)',
      'Inspection, claims and arbitration clauses in the contract',
      'Customs documents and HS classification checked before shipment',
    ],
  },
];

export const supplierRedFlagsEn = [
  'Price far below market, or price changes after the deposit is paid',
  'Bank account in another person’s name or another country, or sudden bank-detail changes by email',
  'Refuses live factory video, pre-shipment inspection or reference calls',
  'Certificates look altered or company names do not match the quotation',
  'Pressures you to pay 100% upfront or claims an “unlock” fee is required',
  'Uses a free email domain (Gmail/Hotmail) for high-value contract negotiations',
];
