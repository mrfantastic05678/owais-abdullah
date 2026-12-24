import React from "react";
import { DirectoryNav } from "@/components/stores/DirectoryNav";

export const metadata = {
  title: {
    template: "%s | Pakistan Store Directory",
    default: "Pakistani E-commerce Store Directory",
  },
  description:
    "Curated directory of Pakistani online stores in fashion, beauty and home, with brands from Karachi, Lahore, Islamabad and more.",
};

export default function StoresLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen text-foreground selection:bg-primary/20 selection:text-primary pt-4 md:pt-6 pb-16">
      <div className="max-w-6xl mx-auto px-5 sm:px-6 mb-10 md:mb-14">
        <DirectoryNav />
      </div>

      {/* Main Content Area */}
      <div className="max-w-6xl mx-auto px-5 sm:px-6">
        {children}
      </div>
    </div>
  );
}
