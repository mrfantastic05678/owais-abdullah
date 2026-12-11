import type { CSSProperties } from "react";

// Accepts both lucide-react and react-icons components
export type SkillIcon = React.ComponentType<{
  size?: number | string;
  className?: string;
  style?: React.CSSProperties;
}>;

interface SkillCardProps {
  name: string;
  /** id of the <symbol> in SkillIconSprite */
  iconId: string;
  color: string;
}

/**
 * One marquee chip. The slider renders every skill four times, so the
 * markup is kept lean: the icon is a <use> into a shared sprite and all
 * colour treatments derive from a single --skill variable (styles live in
 * globals.css under "Skill marquee chip").
 */
const SkillCards = ({ name, iconId, color }: SkillCardProps) => (
  <div className="skill-chip group" style={{ "--skill": color } as CSSProperties}>
    <div className="skill-chip-glow" aria-hidden="true" />
    <div className="skill-chip-card">
      <span className="skill-chip-icon">
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
          <use href={`#${iconId}`} />
        </svg>
      </span>
      <p className="skill-chip-name">{name}</p>
      <span className="skill-chip-line" aria-hidden="true" />
    </div>
  </div>
);

/** Renders each icon once as a <symbol>, referenced by every chip. */
export const SkillIconSprite = ({
  icons,
}: {
  icons: { id: string; icon: SkillIcon }[];
}) => (
  <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
    <defs>
      {icons.map(({ id, icon: Icon }) => (
        <symbol key={id} id={id} viewBox="0 0 24 24">
          <Icon size={24} />
        </symbol>
      ))}
    </defs>
  </svg>
);

export default SkillCards;
