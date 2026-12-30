import {
  Anchor,
  BadgeCheck,
  ClipboardList,
  FileBadge2,
  FileCheck2,
  FileSignature,
  FileText,
  Handshake,
  MessageSquareText,
  PackageCheck,
  ReceiptText,
  Scale,
  Ship,
  ShieldCheck,
  Target,
  Timer,
} from 'lucide-react';
import type { Incoterm, NegotiationStep, PaymentTerm, TradeDoc } from './trade';

export const tradeDocsEn: TradeDoc[] = [
  {
    id: 'quotation', no: '01', name: 'Quotation', thai: 'Quotation', issuer: 'Seller / exporter', when: 'Before agreeing the sale',
    purpose: 'Sets out price, specification, quantity and terms for the buyer’s decision.',
    fields: ['Quote number and issue date', 'Product details/specification', 'Unit price and currency', 'Incoterms and named place', 'Payment terms and validity', 'Lead time and packaging'],
    icon: FileText, tone: '#2563eb',
  },
  {
    id: 'pi', no: '02', name: 'Proforma Invoice (PI)', thai: 'Proforma Invoice', issuer: 'Seller', when: 'After terms are agreed / before opening an L/C or paying a deposit',
    purpose: 'Confirms the order and supports payment or L/C opening.',
    fields: ['Buyer and seller names and addresses', 'Product details and HS code', 'Price, payment terms and Incoterms', 'Beneficiary bank and account number', 'Delivery date and PI expiry', 'Signature of an authorised signatory'],
    icon: ReceiptText, tone: '#7c3aed',
  },
  {
    id: 'po', no: '03', name: 'Purchase Order (PO)', thai: 'Purchase Order', issuer: 'Buyer', when: 'When the buyer places the order',
    purpose: 'The buyer’s formal order, used to check against the PI.',
    fields: ['PO number and date', 'Product/specification/quantity', 'Price and payment terms', 'Delivery place and schedule', 'Documents to be provided', 'Approver / authorised signature'],
    icon: ClipboardList, tone: '#0d9488',
  },
  {
    id: 'contract', no: '04', name: 'Sales Contract', thai: 'Sales Contract', issuer: 'Both parties', when: 'Before production or L/C opening',
    purpose: 'Defines rights, obligations and dispute mechanisms in full.',
    fields: ['Legal names and addresses of both parties', 'Product details and standard', 'Incoterms 2020 and delivery point', 'Payment terms and security', 'Inspection/claims/late-delivery penalties', 'Governing law and arbitration'],
    icon: FileSignature, tone: '#b45309',
  },
  {
    id: 'ci', no: '05', name: 'Commercial Invoice (CI)', thai: 'Commercial Invoice', issuer: 'Seller', when: 'After shipment',
    purpose: 'Used to collect payment and is a core customs document for the importer.',
    fields: ['Invoice number and date', 'Buyer/seller names and addresses', 'Product details and HS code', 'Quantity, unit price and total value', 'Incoterms and country of origin', 'Payment terms and L/C number (if any)'],
    icon: FileCheck2, tone: '#dc2626',
  },
  {
    id: 'packing', no: '06', name: 'Packing List', thai: 'Packing List', issuer: 'Seller', when: 'Together with the Commercial Invoice',
    purpose: 'Shows packages, weights and dimensions for customs and cargo handling.',
    fields: ['Reference to CI/PO', 'Number of packages by type', 'Net and gross weight', 'Dimensions per package (L×W×H)', 'Shipping marks and numbers', 'Packaging details'],
    icon: PackageCheck, tone: '#0e7490',
  },
  {
    id: 'bl', no: '07', name: 'Bill of Lading / Air Waybill', thai: 'Bill of Lading', issuer: 'Carrier or freight forwarder', when: 'When cargo is loaded on the vessel/aircraft',
    purpose: 'Evidence of receipt and, for a B/L, a document of title to the goods.',
    fields: ['Shipper and consignee', 'Port of loading / discharge', 'Goods description and containers/packages', 'On-board date', 'Freight prepaid/collect', 'Original or telex release as agreed'],
    icon: Ship, tone: '#1d4ed8',
  },
  {
    id: 'co', no: '08', name: 'Certificate of Origin (CO)', thai: 'Certificate of Origin', issuer: 'Authorised body, e.g. Ministry of Commerce or chamber of commerce', when: 'Before presenting documents to the bank or importer',
    purpose: 'Proves origin and supports preferential tariff treatment under FTAs (Form E, RCEP, etc.).',
    fields: ['Importer/exporter', 'Goods description and HS code', 'Origin criterion', 'Invoice number and date', 'Issuing-body stamp', 'Correct form for the applicable trade agreement'],
    icon: FileBadge2, tone: '#15803d',
  },
  {
    id: 'inspection', no: '09', name: 'Inspection Certificate', thai: 'Inspection Certificate', issuer: 'Independent inspector, e.g. SGS, Bureau Veritas, Intertek or as agreed', when: 'Before releasing final payment or shipment',
    purpose: 'Confirms quality, quantity and condition against the contract.',
    fields: ['Report number and inspection date', 'Sampling method and standard', 'Results against specification', 'Photos / sealed samples', 'Inspector name and signature', 'Scope and limitations of the report'],
    icon: BadgeCheck, tone: '#0369a1',
  },
  {
    id: 'insurance', no: '10', name: 'Insurance Policy / Certificate', thai: 'Insurance Certificate', issuer: 'Insurer or broker', when: 'When the term is CIF or either party agrees to insure',
    purpose: 'Covers loss or damage to the goods in transit.',
    fields: ['Insured / beneficiary', 'Goods and insured value', 'Cover (e.g. Institute Cargo Clauses A)', 'Route and period of cover', 'Insured amount and currency', 'Reference B/L/invoice numbers'],
    icon: ShieldCheck, tone: '#6d28d9',
  },
];

export const paymentTermsEn: PaymentTerm[] = [
  {
    term: '100% T/T in advance', buyerRisk: 'Very high — pays before seeing goods', sellerRisk: 'Lowest', fit: 'Small orders / samples / new buyers you trust',
    advice: 'The buyer must screen the supplier hard; as a seller, do not count the deal as done until delivery matches spec.', level: 'best-seller',
  },
  {
    term: '30% deposit + 70% before shipment or against B/L copy', buyerRisk: 'Medium', sellerRisk: 'Medium', fit: 'Custom-made goods / trial orders',
    advice: 'Use pre-shipment inspection and release funds against delivery evidence; specify the beneficiary account clearly.', level: 'balanced',
  },
  {
    term: 'L/C at sight (irrevocable)', buyerRisk: 'Low–medium (bank fees apply)', sellerRisk: 'Low–medium if the issuing bank and documents are checked', fit: 'Higher-value orders such as a container of agricultural goods, machinery or solar',
    advice: 'Review the draft L/C before issuance; watch soft clauses, document discrepancies and expiry; use an acceptable bank.', level: 'balanced',
  },
  {
    term: 'D/P (Documents against Payment)', buyerRisk: 'Low–medium', sellerRisk: 'High — goods arrive and the buyer may not pay', fit: 'Familiar markets and goods that are easy to resell',
    advice: 'Unsuitable for customised goods or a new buyer with no track record.', level: 'risky-seller',
  },
  {
    term: 'D/A or Open Account', buyerRisk: 'Lowest', sellerRisk: 'Very high — ship before payment', fit: 'Long-standing buyers with a credit limit and clean payment history',
    advice: 'If unavoidable, buy trade-credit insurance and set a credit limit per buyer.', level: 'risky-seller',
  },
];

export const incotermsEn: Incoterm[] = [
  { code: 'EXW', name: 'Ex Works', seller: 'Delivers only at the seller’s premises', bestFor: 'Buyers with a forwarder in the seller’s country who handle everything', watch: 'The buyer bears risk from the factory gate, including export clearance.' },
  { code: 'FOB', name: 'Free On Board', seller: 'Goods on board at the named port of shipment', bestFor: 'Sea freight where the buyer wants to control freight and insurance', watch: 'Name the port precisely and clarify who pays THC and document fees.' },
  { code: 'CFR', name: 'Cost and Freight', seller: 'Pays goods and freight to the destination port', bestFor: 'Sellers with good freight rates; buyers arrange their own insurance', watch: 'Risk transfers at the port of shipment — the buyer must insure separately.' },
  { code: 'CIF', name: 'Cost, Insurance and Freight', seller: 'Pays goods, freight and minimum insurance to the destination port', bestFor: 'New buyers wanting basic cover and an all-in price', watch: 'Minimum cover under ICC (C) may not cover every risk — agree extra cover if needed.' },
  { code: 'DAP', name: 'Delivered at Place', seller: 'Delivers to the named destination, ready for unloading', bestFor: 'Customers wanting door-to-warehouse convenience', watch: 'The importer still handles import clearance and duties.' },
  { code: 'DDP', name: 'Delivered Duty Paid', seller: 'Delivers to the door including import clearance and duties', bestFor: 'Parcels/e-commerce or buyers wanting a fully landed price', watch: 'The seller carries maximum risk and tax burden — calculate duty and import rules carefully before quoting.' },
];

export const negotiationStepsEn: NegotiationStep[] = [
  { no: '01', title: 'Prepare your data and BATNA', icon: Target, detail: 'Set your target price, walk-away price and at least two alternative suppliers or buyers before you talk. Never let the other side know you have no alternative.', action: 'Write down three numbers: target price, walk-away price, opening offer.' },
  { no: '02', title: 'Open with value, not just price', icon: Anchor, detail: 'Offer clarity: exact specification, consistency, complete documents, fast response and reduced risk for the other side. Then present the price.', action: 'Use: “We can meet your spec at USD X, including Y and Z.”' },
  { no: '03', title: 'Trade concessions conditionally', icon: Scale, detail: 'Every time you lower the price, ask for something back: higher volume, L/C at sight, a longer production window, buyer-paid inspection or a repeat-order commitment.', action: 'Say: “If you can confirm [X], we can review the price to [Y].”' },
  { no: '04', title: 'Handle objections with evidence', icon: MessageSquareText, detail: 'Price too high → show the cost and quality breakdown; lack of trust → offer live factory video, samples or pre-shipment inspection; waiting for others → set a quote validity and a trial option.', action: 'Answer with evidence, not an instant price cut.' },
  { no: '05', title: 'Agree payment and security terms', icon: Handshake, detail: 'Choose L/C at sight or 30/70 T/T with delivery evidence. Avoid 100% advance without security and ensure the beneficiary account matches the legal entity.', action: 'Put deposit, release conditions and required documents in the contract.' },
  { no: '06', title: 'Close with a trial order and a clear timeline', icon: Timer, detail: 'If the buyer hesitates, offer a smaller trial lot to prove quality and delivery, with a defined acceptance date and expiry-dated quotation.', action: 'Say: “Let’s start with a trial order — if quality and delivery are on spec, we scale from the next order.”' },
  { no: '07', title: 'Follow up and build the long-term relationship', icon: Handshake, detail: 'Send a summary, documents and next steps within 24 hours. Follow up politely twice (Day 3 and Day 7), then record the reason and set a reminder for 30–60 days.', action: 'Log every deal in your pipeline and set the next follow-up.' },
];

export const negotiationLeversEn = [
  ['Unit price', 'Higher volume / long-term contract / faster payment'],
  ['Production time', 'Earlier deposit / accept partial shipments'],
  ['Payment terms', 'L/C at sight instead of open account / larger deposit'],
  ['Freight', 'Consolidate orders in one container / change port / FOB instead of CIF'],
  ['Warranty', 'Longer coverage in exchange for a regular spare-parts purchase'],
  ['Special terms', 'Exclusive territory / joint promotion / co-branding'],
];
