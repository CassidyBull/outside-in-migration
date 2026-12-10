import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/seo";
import { DIRECTOR_EMAIL, HELP_EMAIL } from "@/lib/store";
import { InfoPage, QA, STORE_INTRO } from "@/components/store/InfoPage";

export const Route = createFileRoute("/help")({
  head: () => pageHead("Help Centre | Scott Furniture Enterprises", "Delivery, payment and bulk-order help from Scott Furniture Enterprises, Nairobi.", "/help"),
  component: () => (
    <InfoPage eyebrow="Help centre" title="A little help goes a long way." intro={STORE_INTRO}>
      <QA items={[
        ["Do you deliver outside Nairobi?", "Yes. We deliver across Kenya. Our team will confirm the delivery fee and timing for your location."],
        ["How do I pay?", "Use M-PESA Paybill 247247 and Account 560559. Include the transaction code at checkout, then send your order to WhatsApp."],
        ["Can I place a bulk order?", `Absolutely. Schools, hospitals, churches and offices can request a tailored quote by emailing ${HELP_EMAIL} or ${DIRECTOR_EMAIL}.`],
        ["Where are you located?", "Our showroom is at KenAfric Business Park, Ruaraka, Nairobi."],
      ]} />
    </InfoPage>
  ),
});
