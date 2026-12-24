import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { profile } from "@/data/profile";
import { DEFAULT_OG_IMAGE, pageTitle } from "@/lib/seo";
import { titleCase } from "@/lib/title-case";
import { SITE_URL } from "@/lib/site";

const LAST_UPDATED = "24 December 2026";
const DESCRIPTION =
  "What owaisabdullah.dev collects when you visit, chat with Otto, comment or send a message, who processes it, and how to have it deleted.";

export const metadata: Metadata = {
  title: pageTitle("Privacy Policy"),
  description: DESCRIPTION,
  alternates: { canonical: `${SITE_URL}/privacy` },
  openGraph: {
    title: "Privacy Policy | Owais Abdullah",
    description: DESCRIPTION,
    url: `${SITE_URL}/privacy`,
    type: "website",
    images: [DEFAULT_OG_IMAGE],
  },
};

const COLLECTED: { title: string; body: string }[] = [
  {
    title: "When You Browse",
    body: "The site counts views of blog posts and clicks on its promo card. Each count stores the page, your approximate country and city, device type, browser, operating system and the site you came from. It does not store your IP address. Google Analytics also runs on the site and sets its own cookies.",
  },
  {
    title: "When You Chat With Otto",
    body: "Otto is an AI assistant. Your messages, the page you were on, your IP address, approximate location, browser and device are saved. If you share your name, email, phone number or website, those are saved with the chat so I can follow up. Please don't share passwords, card numbers or other sensitive details in the chat.",
  },
  {
    title: "When You Talk To Otto By Voice",
    body: "Your browser asks for the microphone first. While the call is on, your voice is streamed to Google's Gemini service, which produces the replies. This site saves the written transcript in the same way as a text chat. It does not save the audio.",
  },
  {
    title: "When You Send A Message",
    body: "The contact form emails me your name, email address, subject, message and IP address. I use them to reply to you and to stop spam.",
  },
  {
    title: "When You Comment",
    body: "Your name, website (if you add one) and comment are shown publicly once approved. Your email address is stored but never shown.",
  },
  {
    title: "When You Submit Or Claim A Store",
    body: "Store details appear in the public directory after review. Your own name, email address and WhatsApp number are used only to check that you own the store and to contact you about it.",
  },
];

const PROCESSORS: { name: string; purpose: string }[] = [
  { name: "Vercel", purpose: "hosts the website" },
  { name: "Neon", purpose: "stores chats, comments, view counts and directory records" },
  { name: "Sanity", purpose: "stores articles and promo card statistics" },
  { name: "Google Gemini", purpose: "generates Otto's text and voice replies" },
  { name: "Google Analytics", purpose: "measures visits" },
  { name: "Resend", purpose: "delivers contact form and lead emails" },
];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-4 border-t border-border py-10 md:grid-cols-[1fr_2fr] md:gap-10">
      <h2 className="font-heading text-2xl font-semibold text-foreground">{titleCase(title)}</h2>
      <div className="space-y-6 text-base leading-relaxed text-muted-foreground">{children}</div>
    </section>
  );
}

export default function PrivacyPage() {
  const email = profile.contact.email;

  return (
    <div className="mx-auto max-w-5xl px-5 pb-20 pt-6">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Privacy", href: "/privacy" }]} />

      <header className="py-12">
        <p className="text-sm font-medium text-accent-text">Last updated {LAST_UPDATED}</p>
        <h1 className="mt-3 font-heading text-4xl font-semibold leading-[1.05] text-foreground sm:text-5xl">
          Privacy Policy.{" "}
          <span className="block text-muted-foreground">What This Site Knows About You.</span>
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">
          This site is run by {profile.name} from Karachi, Pakistan. I don&apos;t sell your
          information. This page explains what is collected and how to have it removed.
        </p>
      </header>

      <Section title="What is collected">
        {COLLECTED.map(({ title, body }) => (
          <div key={title}>
            <h3 className="text-base font-semibold text-foreground">{titleCase(title)}</h3>
            <p className="mt-1.5">{body}</p>
          </div>
        ))}
      </Section>

      <Section title="Saved in your browser">
        <p>
          Your browser keeps your theme, recent chat messages, a random chat ID, article votes, and
          whether you closed the promo card. Clearing this site&apos;s data in your browser removes
          all of it.
        </p>
      </Section>

      <Section title="Who processes it">
        <p>These services handle data for the site. Some of them are outside your country.</p>
        <ul className="divide-y divide-border border-y border-border">
          {PROCESSORS.map(({ name, purpose }) => (
            <li key={name} className="flex flex-col gap-1 py-3 sm:flex-row sm:gap-6">
              <span className="font-medium text-foreground sm:w-44 sm:shrink-0">{name}</span>
              <span>{purpose}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="How long it is kept">
        <p>
          Chats, comments, messages and store claims are kept until they are no longer needed or you
          ask me to delete them. View counts are kept as statistics.
        </p>
      </Section>

      <Section title="Your choices">
        <p>
          Email{" "}
          <a href={`mailto:${email}`} className="font-medium text-accent-text underline underline-offset-4">
            {email}
          </a>{" "}
          to ask for a copy of what is stored about you, or to have it corrected or deleted. You can
          also use the{" "}
          <Link href="/contact" className="font-medium text-accent-text underline underline-offset-4">
            contact form
          </Link>
          .
        </p>
      </Section>
    </div>
  );
}
