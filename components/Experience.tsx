import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { work } from "@/data/profile";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { RevealGroup, RevealItem } from "@/components/ui/Reveal";

const period = (start: string, end: string) => (start === end ? start : `${start} – ${end}`);

interface ExperienceProps {
  /** Show only the most recent roles and link to the full journey (home page). */
  limit?: number;
}

/** Career ledger: one hairline row per role, period on the left. */
const Experience = ({ limit }: ExperienceProps) => {
  const entries = limit ? work.slice(0, limit) : work;

  return (
    <section id="experience" className="max-w-6xl mx-auto px-5 sm:px-6 py-16 sm:py-24 scroll-mt-24">
      <SectionHeader
        eyebrow="Experience"
        title="Where I've Worked."
        muted="Agencies, Products, Clients."
        description="From WordPress builds and ad campaigns to spec-driven SaaS and AI employees: the roles that shaped how I ship."
      />

      <RevealGroup as="ol" gap={0.08} className="mt-10 sm:mt-14 border-t border-border">
        {entries.map((entry) => {
          const current = entry.end === "Present";
          return (
            <RevealItem
              as="li"
              key={`${entry.company}-${entry.start}`}
              className="group grid gap-3 border-b border-border py-6 sm:grid-cols-[11rem_1fr] sm:gap-10 sm:py-10 md:grid-cols-[14rem_1fr]"
            >
              <div className="flex items-center gap-3 sm:flex-col sm:items-start sm:gap-2">
                <span className="text-sm font-medium tabular-nums text-muted-foreground">
                  {period(entry.start, entry.end)}
                </span>
                {current && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-accent-text">
                    <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
                    Current
                  </span>
                )}
              </div>

              <div className="max-w-2xl">
                <h3 className="text-xl sm:text-2xl font-semibold text-foreground transition-colors group-hover:text-accent-text">
                  {entry.title}
                </h3>
                <p className="mt-1 text-sm font-medium text-foreground/80">{entry.company}</p>
                <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">{entry.description}</p>
              </div>
            </RevealItem>
          );
        })}
      </RevealGroup>

      {entries.length < work.length && (
        <Link
          href="/journey"
          className="group mt-8 inline-flex items-center gap-2 py-1 text-sm font-semibold text-accent-text"
        >
          See The Full Journey
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
        </Link>
      )}
    </section>
  );
};

export default Experience;
