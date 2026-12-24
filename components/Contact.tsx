"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { Send, CheckCircle2, AlertCircle, Loader2, MapPin, ShieldCheck, Bot } from "lucide-react";
import { FaLinkedin, FaGithub } from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";
import { profile } from "@/data/profile";
import { Reveal } from "@/components/ui/Reveal";

type Status = "idle" | "loading" | "success" | "error";
type FieldErrors = Partial<Record<"name" | "email" | "subject" | "message", string>>;

function FieldError({ field, message }: { field: keyof FieldErrors; message?: string }) {
  if (!message) return null;
  return (
    <span id={`${field}-error`} role="alert" className="text-xs text-destructive mt-1.5 block">
      {message}
    </span>
  );
}

export default function Contact() {
  const [status, setStatus] = useState<Status>("idle");
  const [serverError, setServerError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const formRef = useRef<HTMLFormElement>(null);
  const [karachiTime, setKarachiTime] = useState<string>("Karachi, PK (UTC+5)");

  useEffect(() => {
    const formatter = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Karachi",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
    const tick = () => {
      try {
        setKarachiTime(`${formatter.format(new Date())} PKT (Karachi)`);
      } catch {
        setKarachiTime("Karachi, PK (UTC+5)");
      }
    };
    tick();
    const id = setInterval(tick, 30_000);
    return () => clearInterval(id);
  }, []);

  const errorProps = (field: keyof FieldErrors) => ({
    "aria-invalid": Boolean(fieldErrors[field]),
    "aria-describedby": fieldErrors[field] ? `${field}-error` : undefined,
  });

  const clearFieldError = (field: keyof FieldErrors) =>
    setFieldErrors((prev) => ({ ...prev, [field]: undefined }));

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setServerError("");

    const form = e.currentTarget;
    const raw = {
      name: (form.elements.namedItem("name") as HTMLInputElement).value,
      email: (form.elements.namedItem("email") as HTMLInputElement).value,
      subject: (form.elements.namedItem("subject") as HTMLInputElement).value,
      message: (form.elements.namedItem("message") as HTMLTextAreaElement).value,
      website: (form.elements.namedItem("website") as HTMLInputElement)?.value || "",
      _trap: (form.elements.namedItem("_trap") as HTMLInputElement)?.value || "",
    };

    // Client-side Zod validation — loaded on submit so zod stays out of the page bundle
    const { ContactSchema } = await import("@/lib/contact-schema");
    const parsed = ContactSchema.safeParse(raw);
    if (!parsed.success) {
      const errors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as keyof FieldErrors;
        if (!errors[field]) errors[field] = issue.message;
      }
      setFieldErrors(errors);
      const firstInvalid = Object.keys(errors)[0];
      (form.elements.namedItem(firstInvalid) as HTMLElement | null)?.focus();
      return;
    }
    setFieldErrors({});
    setStatus("loading");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(raw),
      });
      const json = await res.json();
      if (!res.ok) {
        setServerError(json.error ?? "Something went wrong. Please try again.");
        setStatus("error");
      } else {
        setStatus("success");
        formRef.current?.reset();
      }
    } catch {
      setServerError("Network error. Please check your connection and try again.");
      setStatus("error");
    }
  };

  return (
    <section id="contact" className="max-w-7xl mx-auto px-5 py-16 sm:py-24 space-y-10 sm:space-y-12">
      {/* Header */}
      <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
        <div>
          <span className="text-sm font-medium text-accent-text">Start a project</span>
          <h2 className="text-4xl sm:text-5xl lg:text-6xl leading-[1.02] text-foreground mt-3">
            Let&apos;s Build It.
          </h2>
          <p className="text-base text-muted-foreground max-w-xl mt-4 leading-relaxed">
            Have a project in mind, need a Digital FTE architecture, or want to discuss engineering contracts? Every build starts with a written spec.
          </p>
        </div>
        <div className="hidden sm:flex items-center gap-2 text-sm text-muted-foreground">
          <span className="w-2 h-2 rounded-full bg-accent" />
          <span>Replies within 24 hours</span>
        </div>
      </Reveal>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-start">
        
        {/* Left: open column, no card. Direct lines first, Otto second. */}
        <div className="lg:col-span-5 flex flex-col gap-10 lg:pr-6">
          <div>
            <p className="text-sm text-muted-foreground">Email</p>
            <a
              href={`mailto:${profile.contact.email}`}
              className="mt-2 inline-block text-xl sm:text-2xl font-semibold tracking-tight text-foreground break-all hover:text-accent-text transition-colors duration-300"
            >
              {profile.contact.email}
            </a>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div>
              <p className="text-sm text-muted-foreground">WhatsApp</p>
              <a
                href="https://wa.me/923262283140"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-block text-base font-medium text-foreground hover:text-accent-text transition-colors duration-300"
              >
                +92 326 2283140
              </a>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Local time</p>
              <p className="mt-2 text-base font-medium text-foreground tabular-nums">
                {karachiTime.replace(" (Karachi)", "")}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 border-t border-border pt-8">
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event("open-chat"))}
              className="group flex flex-1 items-center gap-4 text-left cursor-pointer"
            >
              <span className="relative w-14 h-14 shrink-0 rounded-2xl bg-accent-soft border border-accent/20 grid place-items-center transition-transform duration-300 ease-out-expo group-hover:-translate-y-0.5">
                <Bot className="w-6 h-6 text-accent-text" />
              </span>
              <span>
                <span className="block text-base font-semibold text-foreground">Rather Talk It Through?</span>
                <span className="block text-sm text-muted-foreground mt-0.5">
                  Otto, my AI assistant, can scope your project now.
                </span>
              </span>
            </button>
          </div>

          <div className="flex items-center gap-5 text-muted-foreground">
            <Link href={profile.linkedInUrl} target="_blank" className="hover:text-accent-text transition-colors" aria-label="LinkedIn">
              <FaLinkedin className="w-5 h-5" />
            </Link>
            <Link href={profile.githubUrl} target="_blank" className="hover:text-accent-text transition-colors" aria-label="GitHub">
              <FaGithub className="w-5 h-5" />
            </Link>
            <Link href="https://x.com/mrowaisabdullah" target="_blank" className="hover:text-accent-text transition-colors" aria-label="X (Twitter)">
              <FaXTwitter className="w-5 h-5" />
            </Link>
            <span className="ml-auto inline-flex items-center gap-2 text-sm">
              <MapPin className="w-4 h-4" /> Karachi, Pakistan
            </span>
          </div>
        </div>

        {/* Right Panel (7 Cols): Clean Connect Form */}
        <div className="lg:col-span-7 rounded-3xl border border-border bg-card shadow-chat p-6 sm:p-10 relative flex flex-col">
          
          <div className="mb-6">
            <h3 className="text-xl sm:text-2xl font-semibold tracking-tight text-foreground">
              Send A Direct Message
            </h3>
            <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
              Tell me what you want to build. I read every message myself.
            </p>
          </div>

          {/* Success Panel */}
          {status === "success" && (
            <div role="status" className="mb-6 p-6 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 text-center space-y-3 animate-in fade-in duration-300">
              <div className="w-12 h-12 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center mx-auto text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h4 className="text-base font-bold text-foreground">Message Delivered!</h4>
                <p className="text-xs text-muted-foreground max-w-sm mx-auto leading-relaxed">
                  Thank you for reaching out. Your spec inquiry has been logged and I will personally reply within 24 hours.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setStatus("idle")}
                className="px-4 py-2 text-xs font-bold rounded-xl border border-border bg-card hover:bg-muted text-foreground cursor-pointer transition-colors"
              >
                Send Another Message ↺
              </button>
            </div>
          )}

          {/* Server Error Alert */}
          {serverError && (
            <div role="alert" className="mb-4 p-3 rounded-xl border border-red-500/30 bg-red-500/10 flex items-center gap-2 text-xs text-red-600 dark:text-red-400">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{serverError}</span>
            </div>
          )}

          {/* Form */}
          <form ref={formRef} onSubmit={handleSubmit} className="flex-1 flex flex-col justify-between space-y-4" noValidate>
            
            {/* Honeypot traps */}
            <input type="text" name="_gotcha" className="hidden" tabIndex={-1} autoComplete="off" />
            <input type="text" name="_trap" className="hidden" tabIndex={-1} autoComplete="off" />
            <input type="text" name="website" className="hidden" tabIndex={-1} autoComplete="off" />

            {/* Name & Email Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-foreground mb-2">
                  Name
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  autoComplete="name"
                  required
                  {...errorProps("name")}
                  onChange={() => clearFieldError("name")}
                  placeholder="Alexander Wright"
                  className={`w-full rounded-xl border bg-background px-4 py-3 text-base sm:text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 transition-all ${
                    fieldErrors.name
                      ? "border-red-500 focus:ring-red-500/20"
                      : "border-border focus:border-teal-500 focus:ring-teal-500/20"
                  }`}
                />
                <FieldError field="name" message={fieldErrors.name} />
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-foreground mb-2">
                  Email
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  autoComplete="email"
                  required
                  {...errorProps("email")}
                  onChange={() => clearFieldError("email")}
                  placeholder="alex@company.com"
                  className={`w-full rounded-xl border bg-background px-4 py-3 text-base sm:text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 transition-all ${
                    fieldErrors.email
                      ? "border-red-500 focus:ring-red-500/20"
                      : "border-border focus:border-teal-500 focus:ring-teal-500/20"
                  }`}
                />
                <FieldError field="email" message={fieldErrors.email} />
              </div>
            </div>

            {/* Subject */}
            <div>
              <label htmlFor="subject" className="block text-sm font-medium text-foreground mb-2">
                Subject
              </label>
              <input
                type="text"
                id="subject"
                name="subject"
                required
                {...errorProps("subject")}
                onChange={() => clearFieldError("subject")}
                placeholder="e.g. Digital FTE Architecture for E-commerce Operations"
                className={`w-full rounded-xl border bg-background px-4 py-3 text-base sm:text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 transition-all ${
                  fieldErrors.subject
                    ? "border-red-500 focus:ring-red-500/20"
                    : "border-border focus:border-teal-500 focus:ring-teal-500/20"
                }`}
              />
              <FieldError field="subject" message={fieldErrors.subject} />
            </div>

            {/* Message */}
            <div className="flex-1 flex flex-col">
              <label htmlFor="message" className="block text-sm font-medium text-foreground mb-2">
                Message
              </label>
              <textarea
                id="message"
                name="message"
                rows={4}
                required
                {...errorProps("message")}
                onChange={() => clearFieldError("message")}
                placeholder="Tell me about your workflows, timeline, and what you're looking to build..."
                className={`w-full flex-1 min-h-[140px] rounded-xl border bg-background px-4 py-3 text-base sm:text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 resize-y transition-all ${
                  fieldErrors.message
                    ? "border-red-500 focus:ring-red-500/20"
                    : "border-border focus:border-teal-500 focus:ring-teal-500/20"
                }`}
              />
              <FieldError field="message" message={fieldErrors.message} />
            </div>

            {/* Submit */}
            <div className="pt-2 space-y-2.5">
              <button
                type="submit"
                disabled={status === "loading"}
                className="w-full py-4 rounded-xl font-semibold text-[15px] text-accent-foreground bg-accent hover:bg-accent-hover flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-50 group"
              >
                {status === "loading" ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Sending…</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Send message</span>
                  </>
                )}
              </button>

              <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
                <ShieldCheck className="w-3.5 h-3.5 text-accent-text" />
                <span>Direct engineer review · No sales spam · NDA on request</span>
              </div>
              <p className="text-center text-xs text-muted-foreground">
                Your details are only used to reply. See the{" "}
                <Link href="/privacy" className="underline hover:text-foreground">
                  privacy policy
                </Link>
                .
              </p>
            </div>

          </form>

        </div>

      </div>
    </section>
  );
}
