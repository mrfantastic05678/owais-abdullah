import { Plus } from "lucide-react";
import { titleCase } from "@/lib/title-case";
import { JsonLdFaq } from "@/components/JsonLdFaq";
import { Reveal, RevealGroup, RevealItem } from "@/components/ui/Reveal";

const HOME_FAQS = [
  {
    question: "What exactly is a Digital FTE?",
    answer:
      "An AI agent set up to own a specific role in your business, with your SOPs, your tools, and defined outputs, rather than a chatbot that waits to be asked. It reads the inbox, runs the workflow, and reports back on a schedule.",
  },
  {
    question: "How long does an AI chatbot take to launch?",
    answer:
      "A document-trained, embedded chatbot is typically live in days, not months. Custom agent systems depend on scope. The spec phase tells us the timeline before you commit to anything.",
  },
  {
    question: "Do you hand over the code?",
    answer:
      "Yes. You get the repository, deployment access, and documentation. No lock-in: the system is yours.",
  },
  {
    question: "What do you build with?",
    answer:
      "TypeScript and Next.js for products, Python and the OpenAI Agents SDK for agents, PostgreSQL and vector search for data, Sanity for content. Deployment on Vercel or your own infrastructure.",
  },
  {
    question: "How does pricing work?",
    answer:
      "Fixed-scope projects are quoted after the spec phase, so the price is based on a written definition of the system, not an estimate from a call. Ongoing operation and support are separate, optional retainers.",
  },
  {
    question: "What happens after launch?",
    answer:
      "The system runs in production with monitoring in place. You get reports and a direct line to me. If you have a team, they get a handover so they can operate it themselves.",
  },
  {
    question: "Can an agent really replace a hire?",
    answer:
      "For repetitive, rule-based roles (inbox triage, reporting, data entry, content pipelines), yes, and it works around the clock. For judgment-heavy roles, agents assist rather than replace. The spec phase is where we're honest about which one your case is.",
  },
];

export default function HomeFaq() {
  return (
    <section id="faq" className="max-w-6xl mx-auto px-5 sm:px-6 py-16 sm:py-24 scroll-mt-24">
      <JsonLdFaq faqs={HOME_FAQS} />
      <div className="grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <Reveal className="lg:sticky lg:top-32 lg:self-start">
          <span className="text-sm font-medium text-accent-text">FAQ</span>
          <h2 className="mt-3 text-[2.25rem] sm:text-5xl leading-[1.04] text-foreground">
            Questions, Answered.
            <br />
            <span className="text-muted-foreground">Before You Ask.</span>
          </h2>
          <p className="mt-5 max-w-sm text-base leading-relaxed text-muted-foreground">
            Something else on your mind?{" "}
            <a href="#contact" className="font-medium text-foreground underline decoration-border underline-offset-4 hover:decoration-accent">
              Ask me directly
            </a>
            .
          </p>
        </Reveal>

        <RevealGroup as="ul" gap={0.06} className="border-t border-border">
          {HOME_FAQS.map((faq, i) => (
            <RevealItem as="li" key={faq.question} className="border-b border-border">
              <details name="home-faq" open={i === 0} className="group/faq">
                <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-5 sm:py-6 text-left text-lg font-semibold text-foreground transition-colors hover:text-accent-text [&::-webkit-details-marker]:hidden">
                  {titleCase(faq.question)}
                  <Plus
                    className="mt-1 h-5 w-5 shrink-0 text-muted-foreground transition-transform duration-300 group-open/faq:rotate-45 group-open/faq:text-accent-text"
                    aria-hidden="true"
                  />
                </summary>
                <p className="faq-answer max-w-2xl pb-7 pr-10 text-[15px] leading-relaxed text-muted-foreground">
                  {faq.answer}
                </p>
              </details>
            </RevealItem>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}
