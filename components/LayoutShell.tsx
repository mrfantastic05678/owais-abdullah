"use client";

import { usePathname } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { ConditionalUI } from "@/components/ConditionalUI";
import { WebMCPProvider } from "@/components/WebMCPProvider";
import ScrollProgress from "@/components/ScrollProgress";

/**
 * Wraps Header, Footer, Chatbot, and WebMCP tool registration.
 * Hides all of them on /studio and /admin routes.
 */
export function LayoutShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isStudio = pathname.startsWith("/studio");
  const isAdmin = pathname.startsWith("/admin");
  const isIsolated = isStudio || isAdmin;

  return (
    <>
      {!isIsolated && <WebMCPProvider />}
      {!isIsolated && <ScrollProgress />}
      {!isIsolated && <Header />}
      <ConditionalUI />
      <main className={isIsolated ? "" : "pt-24"}>{children}</main>
      {!isIsolated && <Footer />}
    </>
  );
}
