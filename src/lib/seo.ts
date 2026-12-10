import { DIRECTOR_EMAIL, HELP_EMAIL, SITE_URL, SOCIAL, WHATSAPP_NUMBER } from "./store";

export const faqs: [string, string][] = [
  ["Where is Scott Furniture in Nairobi?", "Scott Furniture Enterprises is at KenAfric Business Park, Ruaraka, Nairobi, Kenya. Visit our showroom Monday to Saturday, 8am to 6pm, to see desks, chairs, workstations and sofas in person."],
  ["How much is an executive desk in Nairobi?", `Our 2.2Mtrs Executive Office Desk is KES 98,000 and the 1.4Mtrs Office Desk is KES 25,000. Prices depend on size, material and finish — contact us on WhatsApp +${WHATSAPP_NUMBER} for a full quotation.`],
  ["Do you deliver office furniture in Nairobi?", "Yes. We deliver within Nairobi in 1-3 days and across Kenya in 2-7 days. Our team confirms the delivery fee for your location when you order."],
  ["How do I pay with M-PESA?", `Pay via M-PESA Paybill 247247, Account 560559. Enter the transaction code at checkout or send it to us on WhatsApp +${WHATSAPP_NUMBER}, and we dispatch your order right away.`],
  ["Do you do bulk office furniture for companies?", `Yes. We supply offices, schools, hospitals and churches with workstations, visitors chairs, boardroom tables and more at bulk prices. Email ${HELP_EMAIL} or ${DIRECTOR_EMAIL} for a tailored quote.`],
];

export const BUSINESS_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "LocalBusiness",
      "@id": `${SITE_URL}/#business`,
      name: "Scott Furniture Enterprises",
      description: "Premium office, home and executive furniture store in Nairobi, Kenya.",
      url: `${SITE_URL}/`,
      telephone: `+${WHATSAPP_NUMBER}`,
      email: HELP_EMAIL,
      image: `${SITE_URL}/logo.png`,
      logo: `${SITE_URL}/logo.png`,
      priceRange: "KES 5,800 - KES 198,000",
      currenciesAccepted: "KES",
      paymentAccepted: "M-PESA, Cash",
      address: { "@type": "PostalAddress", streetAddress: "KenAfric Business Park, Ruaraka", addressLocality: "Nairobi", addressCountry: "KE" },
      openingHoursSpecification: [{ "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], opens: "08:00", closes: "18:00" }],
      sameAs: [SOCIAL.facebook, SOCIAL.instagram, SOCIAL.tiktok],
    },
    {
      "@type": "FAQPage",
      "@id": `${SITE_URL}/#faq`,
      mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
    },
  ],
};

export function pageHead(title: string, description: string, path: string) {
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: `${SITE_URL}${path}` },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}${path}` }],
  };
}
