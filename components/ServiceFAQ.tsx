"use client";

import React from "react";
import { titleCase } from "@/lib/title-case";
import { motion } from "motion/react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

interface ServiceFAQProps {
  faqs: Array<{
    question: string;
    answer: string;
  }>;
}

const ServiceFAQ: React.FC<ServiceFAQProps> = ({ faqs }) => {
  return (
    <section className="py-14 sm:py-20 border-t border-border/40">
      <div className="max-w-3xl mx-auto px-5">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-3xl font-bold text-foreground mb-12 text-center"
        >
          Frequently Asked Questions
        </motion.h2>
        <Accordion type="single" collapsible className="space-y-4">
          {faqs.map((faq, index) => (
            <AccordionItem
              key={index}
              value={`item-${index}`}
              className="bg-card rounded-2xl border border-border px-6 hover:border-accent/40 transition-all"
            >
              <AccordionTrigger className="text-left hover:no-underline">
                {titleCase(faq.question)}
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                {faq.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
};

export default ServiceFAQ;
