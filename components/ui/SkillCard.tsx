"use client";
import React from "react";
import { motion } from "motion/react";
import { titleCase } from "@/lib/title-case";

interface SkillCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
}

const SkillCard: React.FC<SkillCardProps> = ({ icon: Icon, title, description }) => {
  return (
    <motion.div
      whileHover={{ y: -2 }}
      className="group h-full flex flex-col border border-border p-6 rounded-xl hover:border-accent/40 transition-colors duration-300 bg-card"
    >
      <div className="w-12 h-12 rounded-lg bg-muted border border-border flex items-center justify-center group-hover:border-accent transition-colors duration-300 mb-4">
        <div className="text-xl text-accent" aria-hidden="true">{Icon}</div>
      </div>
      <h3 className="text-lg text-foreground font-medium mb-2">{titleCase(title)}</h3>
      <p className="text-muted-foreground text-sm leading-relaxed">{description}</p>
    </motion.div>
  );
};

export default SkillCard;
