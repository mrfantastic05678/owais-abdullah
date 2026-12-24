"use client";

import React, { useEffect, useState, useRef } from "react";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import { X, ArrowRight } from "lucide-react";
import Image from "next/image";
import { urlFor } from "@/sanity/lib/image";
import { titleCase } from "@/lib/title-case";
import { canShowNotice, holdNotice, onNoticeFree, releaseNotice } from "@/lib/notice-slot";

type VariantType = "A" | "B";

/** On phones the card would sit on the hero buttons, so wait until they are scrolled away. */
const isClearOfHero = () => window.innerWidth >= 640 || window.scrollY > window.innerHeight * 0.8;

interface SanityImageRef {
  _type: string;
  asset: {
    _ref: string;
    _type: string;
  };
}

interface PromoConfig {
  _id?: string;
  title?: string;
  campaignName?: string;
  isActive?: boolean;
  mode?: "ab_test" | "variant_a" | "variant_b";
  scrollTriggerPercent?: number;
  delaySeconds?: number;
  autoCloseSeconds?: number;
  dismissalCooldown?: "session" | "3_hours" | "6_hours" | "12_hours" | "24_hours" | "3_days" | "7_days";
  position?: "bottom-right" | "bottom-left" | "bottom-center" | "top-right" | "top-left" | "top-center" | "middle-right" | "middle-left" | "middle-center";
  variantA?: {
    badgeText?: string;
    headline?: string;
    description?: string;
    featureTags?: string[];
    bannerImage?: SanityImageRef;
    ctaText?: string;
    ctaUrl?: string;
  };
  variantB?: {
    badgeText?: string;
    founderName?: string;
    founderTitle?: string;
    founderAvatar?: SanityImageRef;
    headline?: string;
    note?: string;
    ctaText?: string;
    ctaUrl?: string;
  };
}

function buildTrackedUrl(
  rawUrl?: string,
  variantKey: VariantType = "A",
  campaignName?: string,
  pathname: string = "/"
): string {
  const fallbackUrl = "https://octively.com";
  const target = rawUrl?.trim() || fallbackUrl;

  try {
    const url = new URL(target.startsWith("http") ? target : `https://${target}`);
    const campaign = campaignName?.trim() || "promo_toast";

    // Inject dynamic UTM tracking parameters
    if (!url.searchParams.has("utm_source")) {
      url.searchParams.set("utm_source", "owaisabdullah.dev");
    }
    if (!url.searchParams.has("utm_medium")) {
      url.searchParams.set("utm_medium", `toast_variant_${variantKey.toLowerCase()}`);
    }
    if (!url.searchParams.has("utm_campaign")) {
      url.searchParams.set("utm_campaign", campaign);
    }
    // utm_content captures the exact page where user clicked (e.g. /blog/..., /services/..., /stack/..., /)
    url.searchParams.set("utm_content", pathname.replace(/^\//, "") || "homepage");
    url.searchParams.set("utm_term", `variant_${variantKey.toLowerCase()}`);

    return url.toString();
  } catch {
    return target;
  }
}

export default function OctivelyPromoToast() {
  const [ottoSide, setOttoSide] = useState<"left" | "right">("right");
  const pathname = usePathname();
  const [isVisible, setIsVisible] = useState(false);
  const [variant, setVariant] = useState<VariantType>("A");
  const [config, setConfig] = useState<PromoConfig | null>(null);
  const impressionLoggedRef = useRef(false);
  const isHoveredRef = useRef(false);
  const autoCloseTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    let stopTriggers: (() => void) | undefined;
    let unmounted = false;

    // Fetch live config from Sanity
    async function initPromo() {
      try {
        const res = await fetch("/api/promo-config");
        if (res.ok) {
          const data = await res.json();
          if (data && data.isActive === false) {
            return;
          }
          setConfig(data);
          setupTrigger(data);
        } else {
          setupTrigger(null);
        }
      } catch {
        setupTrigger(null);
      }
    }

    function setupTrigger(liveConfig: PromoConfig | null) {
      if (unmounted) return;
      // 1. Check dismissal cooldown (Session or Timed in localStorage)
      const sessionDismissed = sessionStorage.getItem("octively_toast_session_dismissed");
      if (sessionDismissed === "true") {
        return;
      }

      const dismissedUntil = localStorage.getItem("octively_toast_dismissed_until");
      if (dismissedUntil && Number(dismissedUntil) > Date.now()) {
        return;
      }

      // 2. Determine variant based on Sanity mode
      const mode = liveConfig?.mode || "ab_test";
      let assignedVariant: VariantType = "A";

      if (mode === "variant_a") {
        assignedVariant = "A";
      } else if (mode === "variant_b") {
        assignedVariant = "B";
      } else {
        // Smart A/B rotation: if user didn't interact with previous variant, alternate on next page!
        const lastSeen = localStorage.getItem("octively_toast_last_seen") as VariantType | null;
        if (lastSeen === "A") {
          assignedVariant = "B";
        } else if (lastSeen === "B") {
          assignedVariant = "A";
        } else {
          assignedVariant = Math.random() < 0.5 ? "A" : "B";
        }
      }

      setVariant(assignedVariant);

      // 3. Setup Triggers
      const delayMs = (liveConfig?.delaySeconds ?? 6) * 1000;
      const scrollPercentThreshold = (liveConfig?.scrollTriggerPercent ?? 30) / 100;

      let triggered = false;
      let due = false;
      const showToast = () => {
        due = true;
        if (triggered || !isClearOfHero() || !canShowNotice("promo")) return;
        triggered = true;
        holdNotice("promo");
        window.removeEventListener("scroll", handleScroll);
        try {
          const saved = JSON.parse(localStorage.getItem("otto-position") ?? "null") as { side?: string } | null;
          if (saved?.side === "left" || saved?.side === "right") setOttoSide(saved.side);
        } catch {
          /* ignore malformed storage */
        }
        setIsVisible(true);
      };

      const timer = setTimeout(() => {
        showToast();
      }, delayMs);

      const handleScroll = () => {
        const scrollY = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        if (due || (docHeight > 0 && scrollY / docHeight >= scrollPercentThreshold)) {
          showToast();
        }
      };

      window.addEventListener("scroll", handleScroll, { passive: true });

      // If Otto was talking when the card came due, show it once his bubble has
      // finished fading out.
      let pause: ReturnType<typeof setTimeout> | undefined;
      const stopWaiting = onNoticeFree(() => {
        clearTimeout(pause);
        if (due) pause = setTimeout(showToast, 1000);
      });

      stopTriggers = () => {
        clearTimeout(timer);
        clearTimeout(pause);
        stopWaiting();
        window.removeEventListener("scroll", handleScroll);
      };
    }

    initPromo();
    return () => {
      unmounted = true;
      stopTriggers?.();
      releaseNotice("promo");
    };
  }, []);

  useEffect(() => {
    if (!isVisible) releaseNotice("promo");
  }, [isVisible]);

  // Log impression when toast becomes visible and mark last seen
  useEffect(() => {
    if (isVisible && !impressionLoggedRef.current) {
      impressionLoggedRef.current = true;
      localStorage.setItem("octively_toast_last_seen", variant);
      try {
        fetch("/api/promo-tracking", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ event: "impression", variant, path: pathname }),
        }).catch(() => {});
      } catch {}
    }
  }, [isVisible, variant, pathname]);

  const handleDismiss = () => {
    setIsVisible(false);
    const cooldown = config?.dismissalCooldown || "24_hours";

    if (cooldown === "session") {
      sessionStorage.setItem("octively_toast_session_dismissed", "true");
    } else {
      const cooldownMap: Record<string, number> = {
        "3_hours": 3 * 60 * 60 * 1000,
        "6_hours": 6 * 60 * 60 * 1000,
        "12_hours": 12 * 60 * 60 * 1000,
        "24_hours": 24 * 60 * 60 * 1000,
        "3_days": 3 * 24 * 60 * 60 * 1000,
        "7_days": 7 * 24 * 60 * 60 * 1000,
      };

      const ms = cooldownMap[cooldown] ?? 24 * 60 * 60 * 1000;
      const nextAvailable = Date.now() + ms;
      localStorage.setItem("octively_toast_dismissed_until", nextAvailable.toString());
    }

    try {
      fetch("/api/promo-tracking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ event: "dismiss", variant, path: pathname }),
      }).catch(() => {});
    } catch {}
  };

  // Auto-close countdown (default 15 seconds) with smart hover pause
  useEffect(() => {
    if (!isVisible) {
      if (autoCloseTimerRef.current) clearTimeout(autoCloseTimerRef.current);
      return;
    }

    const autoCloseSeconds = config?.autoCloseSeconds ?? 15;
    if (autoCloseSeconds <= 0) return;

    const ms = autoCloseSeconds * 1000;

    autoCloseTimerRef.current = setTimeout(() => {
      if (!isHoveredRef.current) {
        handleDismiss();
      }
    }, ms);

    return () => {
      if (autoCloseTimerRef.current) clearTimeout(autoCloseTimerRef.current);
    };
  }, [isVisible, config?.autoCloseSeconds]);

  const handleMouseEnter = () => {
    isHoveredRef.current = true;
    if (autoCloseTimerRef.current) clearTimeout(autoCloseTimerRef.current);
  };

  const handleMouseLeave = () => {
    isHoveredRef.current = false;
    const autoCloseSeconds = config?.autoCloseSeconds ?? 15;
    if (autoCloseSeconds > 0) {
      // Resume a gentle grace period (8 seconds) so it won't disappear abruptly
      const graceMs = Math.min(autoCloseSeconds * 1000, 8000);
      autoCloseTimerRef.current = setTimeout(() => {
        if (!isHoveredRef.current) {
          handleDismiss();
        }
      }, graceMs);
    }
  };

  const handleCtaClick = () => {
    try {
      const payload = JSON.stringify({ event: "click", variant, path: pathname });
      if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
        const blob = new Blob([payload], { type: "application/json" });
        navigator.sendBeacon("/api/promo-tracking", blob);
      } else {
        fetch("/api/promo-tracking", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: payload,
          keepalive: true,
        }).catch(() => {});
      }
    } catch {}
  };

  const dataA = config?.variantA;
  const dataB = config?.variantB;

  const founderAvatarB = dataB?.founderAvatar
    ? urlFor(dataB.founderAvatar).width(80).height(80).url()
    : "/assets/owais-abdullah.webp";

  // Keep clear of Otto: mirror away from the corner Otto is parked in, and on
  // phones lift bottom toasts above Otto's resting zone.
  const configured = config?.position || "bottom-left";
  const position =
    ottoSide === "left" && configured.endsWith("-left")
      ? configured.replace("-left", "-right")
      : ottoSide === "right" && configured.endsWith("-right") && configured.startsWith("bottom")
        ? configured.replace("-right", "-left")
        : configured;
  const positionClasses: Record<string, string> = {
    "bottom-right": "bottom-24 sm:bottom-5 right-4 sm:right-5",
    "bottom-left": "bottom-24 sm:bottom-5 left-4 sm:left-5",
    "bottom-center": "bottom-24 sm:bottom-5 left-1/2 -translate-x-1/2",
    "top-right": "top-24 right-5",
    "top-left": "top-24 left-5",
    "top-center": "top-24 left-1/2 -translate-x-1/2",
    "middle-right": "top-1/2 -translate-y-1/2 right-5",
    "middle-left": "top-1/2 -translate-y-1/2 left-5",
    "middle-center": "top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2",
  };
  const activePositionClass = positionClasses[position] || positionClasses["bottom-left"];

  // Dynamic tracked target URLs with utm_content set to current pathname
  const trackedUrlA = buildTrackedUrl(dataA?.ctaUrl, "A", config?.campaignName, pathname);
  const trackedUrlB = buildTrackedUrl(dataB?.ctaUrl, "B", config?.campaignName, pathname);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.aside
          initial={{ opacity: 0, y: 30, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.94, transition: { duration: 0.2 } }}
          transition={{ type: "spring", stiffness: 380, damping: 28 }}
          style={{ width: "340px", maxWidth: "calc(100vw - 32px)" }}
          className={`fixed z-[6000] font-sans pointer-events-auto ${activePositionClass}`}
          role="complementary"
          aria-label={config?.title || "Promotional Announcement"}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
        >
          <div className="relative rounded-2xl border border-border bg-card text-card-foreground p-5 shadow-chat">
            {/* Dismiss Button */}
            <button
              onClick={handleDismiss}
              aria-label="Close promotion"
              className="absolute top-2 right-2 w-8 h-8 rounded-full text-muted-foreground hover:bg-muted hover:text-foreground flex items-center justify-center transition-colors z-20"
            >
              <X size={15} />
            </button>

            {variant === "A" ? (
              /* Variant A: product offer */
              <div className="relative z-10 flex flex-col gap-2.5">
                <p className="pr-8 text-[13px] font-medium text-accent-text">
                  {dataA?.badgeText || "For agencies and developers · Free"}
                </p>

                {/* Hooking Headline */}
                <h4 className="text-base font-semibold text-foreground leading-snug tracking-tight">
                  {titleCase(dataA?.headline || "Ship Branded AI Chatbots To Clients In 2 Minutes")}
                </h4>

                {/* Minimal Subtext */}
                <p className="text-[13px] text-muted-foreground leading-relaxed">
                  {dataA?.description ||
                    "1-line embed, white-label client portals, zero maintenance. Monetize AI chatbots for your clients today."}
                </p>

                <a
                  href={trackedUrlA}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleCtaClick}
                  className="group mt-1.5 flex items-center justify-center gap-1.5 w-full py-2.5 px-4 rounded-xl bg-accent text-accent-foreground hover:bg-accent-hover text-sm font-semibold transition-colors"
                >
                  <span>{dataA?.ctaText || "Claim Free AI Chatbot"}</span>
                  <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform duration-200" />
                </a>
              </div>
            ) : (
              /* Variant B: note from the founder */
              <div className="relative z-10 flex flex-col gap-2.5">
                {/* Founder Header */}
                <div className="flex items-center gap-2.5 pr-6">
                  <div className="relative w-8 h-8 rounded-full overflow-hidden shrink-0 bg-muted">
                    <Image
                      src={founderAvatarB}
                      alt={dataB?.founderName || "Owais Abdullah"}
                      fill
                      sizes="32px"
                      className="object-cover object-top"
                      unoptimized={founderAvatarB.startsWith("/assets")}
                    />
                  </div>
                  <div>
                    <span className="text-[13px] font-medium text-accent-text block leading-tight">
                      {dataB?.badgeText || "Founder Note · Free for Agencies"}
                    </span>
                    {dataB?.founderName && (
                      <span className="text-xs text-muted-foreground block leading-tight mt-0.5">
                        {dataB.founderName} {dataB.founderTitle ? `· ${dataB.founderTitle}` : ""}
                      </span>
                    )}
                  </div>
                </div>

                {/* Hooking Headline */}
                <h4 className="text-base font-semibold text-foreground leading-snug tracking-tight">
                  {titleCase(dataB?.headline || "Monetize Custom AI Chatbots For Your Web Clients")}
                </h4>

                {/* Editorial Quote Box */}
                <p className="text-[13px] text-muted-foreground leading-relaxed">
                    &ldquo;{dataB?.note ||
                      "I built Octively so developers and agency owners can deploy custom trained AI chatbots to clients with zero backend code."}&rdquo;
                </p>

                <a
                  href={trackedUrlB}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleCtaClick}
                  className="group mt-1.5 flex items-center justify-center gap-1.5 w-full py-2.5 px-4 rounded-xl bg-accent text-accent-foreground hover:bg-accent-hover text-sm font-semibold transition-colors"
                >
                  <span>{dataB?.ctaText || "Claim Free AI Chatbot"}</span>
                  <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform duration-200" />
                </a>
              </div>
            )}
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
