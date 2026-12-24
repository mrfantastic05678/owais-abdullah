import { JsonLd } from "@/components/JsonLd";
import { Faq } from "@/types/post";

export const JsonLdFaq = ({ faqs }: { faqs: Faq[] }) => {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  return (
    <JsonLd data={faqSchema} />
  );
};
