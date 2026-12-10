import { createFileRoute } from "@tanstack/react-router";
import { faqs, pageHead } from "@/lib/seo";
import { InfoPage, QA } from "@/components/store/InfoPage";

export const Route = createFileRoute("/faq")({
  head: () => pageHead("FAQ | Scott Furniture Enterprises Nairobi", "Answers about our Nairobi showroom, prices, delivery across Kenya, M-PESA payment and bulk orders.", "/faq"),
  component: () => (
    <InfoPage eyebrow="Questions & answers" title="Frequently asked questions." intro="Everything customers ask about buying office and home furniture from Scott Furniture Enterprises in Nairobi, Kenya.">
      <QA items={faqs} />
    </InfoPage>
  ),
});
