import type { Lead } from '../data/leads';
import { formatDateEn } from './format';

export type EmailStage = 'first' | 'followup1' | 'followup2';

function greeting(lead: Lead) {
  if (lead.contactPerson && !/protected|not disclosed|ไม่เปิดเผย/i.test(lead.contactPerson)) {
    const first = lead.contactPerson.split(/[\s(]/)[0];
    if (first && first.length > 1 && !first.includes('*') && /^[A-Za-z]/.test(first)) return `Dear ${first},`;
  }
  return 'Dear Purchasing Team,';
}

export function emailSubject(lead: Lead, stage: EmailStage) {
  if (stage === 'first') {
    return `${lead.product.split('(')[0].trim()} — quotation for your ${lead.sourceName} requirement (Ref. ${lead.sourceId.slice(0, 18)})`;
  }
  if (stage === 'followup1') {
    return `Follow-up: ${lead.product.split('(')[0].trim()} quotation — ${lead.buyerCountry} requirement`;
  }
  return `Final follow-up: ${lead.product.split('(')[0].trim()} — should I close your file?`;
}

export function buildEmail(lead: Lead, stage: EmailStage) {
  const ref = lead.sourceId.slice(0, 22);
  const posted = formatDateEn(lead.postedDate);
  const hello = greeting(lead);

  if (stage === 'followup1') {
    return `${hello}

I am following up on my quotation for ${lead.product.toLowerCase()} sent on [date]. I understand purchasing teams are busy, so I will keep this short.

To recap your published requirement:
• Product: ${lead.product}
• Quantity: ${lead.quantity}
• Trade term: ${lead.tradeTerm} · Payment: ${lead.paymentTerm}
• Destination: ${lead.destination}

Our offer remains: [key spec] · [packing] · [unit price] ${lead.tradeTerm} ${lead.destination} · lead time [X] days · quote valid until [date].

Would it help if I sent a sample set or a formal quotation sheet for your comparison? A one-line reply is enough — for example, “send sample”, “revise price to USD ___”, or “not required”.

Best regards,
[Your Name]
[Company] · [Email] · [Phone / WhatsApp]
Source reference: ${lead.sourceName} ${lead.sourceUrl}`;
  }

  if (stage === 'followup2') {
    return `${hello}

I have not heard back on the ${lead.product.split('(')[0].trim().toLowerCase()} requirement you published on ${posted}, so I will assume the timing is not right and close my follow-up file.

If you still need a supplier for ${lead.quantity}, reply “still open” and I will re-confirm stock, price and lead time within [24/48] hours. If another colleague handles this category, I would be grateful if you could forward this note.

Thank you for your time and I wish you a successful sourcing quarter.

Best regards,
[Your Name]
[Company] · [Email] · [Phone / WhatsApp]
Original source: ${lead.sourceName} ${lead.sourceUrl}`;
  }

  return `${hello}

I am writing in response to your requirement for ${lead.product}, published on ${lead.sourceName} on ${posted} (Ref. ${ref}).

Your published details:
• Product: ${lead.product}
• Quantity: ${lead.quantity}
• Trade term: ${lead.tradeTerm} · Payment: ${lead.paymentTerm}
• Destination: ${lead.destination}
• Supplier origin requested: ${lead.supplierOrigin}

We are [Your Company], a [city, country]-based export sourcing partner for [category]. We can offer:
• Specification: [grade / size / certification]
• Packaging: [packing details]
• Price: [USD ___ per unit] ${lead.tradeTerm} ${lead.destination}
• Lead time: [__] days after [deposit / L/C confirmation]
• Quote validity: [14/30] days

[Add one relevant proof point: e.g. “The factory is ISO 9001 certified and has supplied this specification to buyers in [market] for [X] years.”]

To prepare an accurate offer, could you please confirm:
1. [Most important missing spec, e.g. grade and moisture limit];
2. [Required certification / labelling];
3. [Target price and expected shipment date].

I can send a formal quotation, product specification and sample plan within [24/48] hours of your confirmation. If you are not the right contact for this category, I would appreciate being pointed to the responsible colleague.

Best regards,
[Your Name]
[Company] · [Email] · [Phone / WhatsApp]
Source: ${lead.sourceName} ${lead.sourceUrl}`;
}

export function rfqSubject(lead: Lead) {
  return `RFQ: ${lead.product} — ${lead.quantity} to ${lead.destination}`;
}

export function buildSupplierRfq(lead: Lead) {
  return `Dear Sales Team,

We are sourcing the following item for an export order and would like your best factory-direct offer:

• Product: ${lead.product}
• Quantity: ${lead.quantity}
• Required specification: [insert full spec]
• Destination: ${lead.destination}
• Trade term required: ${lead.tradeTerm}
• Target purchase price: [USD ___ per unit]
• Required delivery: [date / __ days]

Please send:
1. Unit price and price validity;
2. MOQ, production lead time and monthly capacity;
3. Packaging details and carton dimensions / gross weight;
4. Certifications and test reports;
5. Sample cost and sample lead time;
6. Benefit terms for a first trial order and repeat orders.

Payment terms we can work with: [e.g. 30% T/T deposit, 70% against B/L copy, or L/C at sight].

Please reply by [date] so we can shortlist suppliers for this buyer.

Best regards,
[Your Name]
[Company] · [Email] · [Phone / WhatsApp]`;
}
