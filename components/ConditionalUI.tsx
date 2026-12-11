"use client";

import { usePathname } from "next/navigation";
import { ChatHost } from "@/components/otto/ChatHost";
import dynamic from "next/dynamic";

// Neither shows on first paint (toast waits, HUD reacts to chat navigation),
// so keep them out of the initial bundle.
const OctivelyPromoToast = dynamic(() => import("@/components/OctivelyPromoToast"), { ssr: false });
const AgentNavigationHUD = dynamic(
  () => import("@/components/ui/AgentNavigationHUD").then((m) => m.AgentNavigationHUD),
  { ssr: false }
);

export function ConditionalUI() {
  const pathname = usePathname();
  const isBlogPost = pathname.startsWith("/blog/") && pathname.length > 6;
  const isStudio = pathname.startsWith("/studio");
  const isInsights = pathname.startsWith("/insights-0786");
  const isAdmin = pathname.startsWith("/admin");
  const isPrivateArea = isStudio || isInsights || isAdmin;

  return (
    <>
      <AgentNavigationHUD />
      {!isPrivateArea && <ChatHost />}
      {!isPrivateArea && <OctivelyPromoToast />}
    </>
  );
}