import {
  BarChart3,
  Bot,
  BrainCircuit,
  GraduationCap,
  LayoutGrid,
  Puzzle,
  ShoppingBag,
  Store,
  UserRound,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { titleCase } from "@/lib/title-case";

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  "Digital FTE": Bot,
  "AI Tool": BrainCircuit,
  Platform: LayoutGrid,
  Ecommerce: ShoppingBag,
  Marketplace: Store,
  WordPress: Puzzle,
  Personal: UserRound,
  Dashboard: BarChart3,
  Tool: Wrench,
  Institution: GraduationCap,
};

/** True when a project has a real picture (a screenshot), not the grey stand-in. */
export const hasProjectImage = (image: string | null): image is string =>
  Boolean(image) && !image!.includes("placeholder");

interface ProjectCoverProps {
  title: string;
  category: string;
  techStack: string[];
}

/** Typographic cover for projects that have no public screen to photograph. */
export default function ProjectCover({ title, category, techStack }: ProjectCoverProps) {
  const Icon = CATEGORY_ICONS[category] ?? Wrench;

  return (
    <div aria-hidden="true" className="relative h-full w-full overflow-hidden bg-accent-soft p-5 flex flex-col justify-between">
      <Icon
        strokeWidth={1}
        className="absolute -bottom-8 -right-6 h-40 w-40 text-accent-text opacity-20 transition-transform duration-500 group-hover:scale-105"
      />
      <span className="relative max-w-[14ch] font-heading text-2xl font-semibold leading-[1.1] tracking-tight text-foreground [text-wrap:balance]">
        {titleCase(title)}
      </span>
      <span className="relative max-w-[75%] text-xs leading-relaxed text-muted-foreground">
        {techStack.slice(0, 3).join(" · ")}
      </span>
    </div>
  );
}
