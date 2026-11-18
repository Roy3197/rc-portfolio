import type { SVGProps } from "react";
import {
  siGithub,
  siGraphql,
  siLaravel,
  siMysql,
  siNextdotjs,
  siNodedotjs,
  siPhp,
  siPostgresql,
  siReact,
  siSpringboot,
  siTypescript,
  type SimpleIcon,
} from "simple-icons";
import { Webhook, type LucideIcon } from "lucide-react";

type IconProps = SVGProps<SVGSVGElement> & { size?: number | string };

/** Render a Simple Icons brand mark in `currentColor`. */
export function BrandIcon({ icon, size = "1em", ...rest }: IconProps & { icon: SimpleIcon }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden {...rest}>
      <path d={icon.path} />
    </svg>
  );
}

/** LinkedIn isn't in Simple Icons (removed at LinkedIn's request), so it's drawn here. */
export function LinkedInIcon({ size = "1em", ...rest }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden {...rest}>
      <path
        fillRule="evenodd"
        d="M4 2h16a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm2 7.5h3V18H6V9.5Zm-.1-3a1.6 1.6 0 1 0 3.2 0 1.6 1.6 0 1 0-3.2 0ZM11 9.5h2.9v1.2c.5-.9 1.6-1.5 3-1.5 2.4 0 3.1 1.5 3.1 3.6V18h-3v-4.7c0-1.1-.3-1.8-1.3-1.8-1 0-1.7.7-1.7 1.9V18h-3V9.5Z"
      />
    </svg>
  );
}

/**
 * Java: the official cup-and-steam logo. Paths from Devicon (MIT,
 * icons/java/java-original.svg). Java is a trademark of Oracle.
 * Full colour when `tinted` (front face of a toolkit block), else currentColor.
 */
export function JavaLogo({ size = "1em", tinted = false, ...rest }: IconProps & { tinted?: boolean }) {
  const blue = tinted ? "#0074BD" : "currentColor";
  const red = tinted ? "#EA2D2E" : "currentColor";
  return (
    <svg viewBox="0 0 128 128" width={size} height={size} aria-hidden {...rest}>
      <path fill={blue} d="M47.617 98.12s-4.767 2.774 3.397 3.71c9.892 1.13 14.947.968 25.845-1.092 0 0 2.871 1.795 6.873 3.351-24.439 10.47-55.308-.607-36.115-5.969zm-2.988-13.665s-5.348 3.959 2.823 4.805c10.567 1.091 18.91 1.18 33.354-1.6 0 0 1.993 2.025 5.132 3.131-29.542 8.64-62.446.68-41.309-6.336z" />
      <path fill={red} d="M69.802 61.271c6.025 6.935-1.58 13.17-1.58 13.17s15.289-7.891 8.269-17.777c-6.559-9.215-11.587-13.792 15.635-29.58 0 .001-42.731 10.67-22.324 34.187z" />
      <path fill={blue} d="M102.123 108.229s3.529 2.91-3.888 5.159c-14.102 4.272-58.706 5.56-71.094.171-4.451-1.938 3.899-4.625 6.526-5.192 2.739-.593 4.303-.485 4.303-.485-4.953-3.487-32.013 6.85-13.743 9.815 49.821 8.076 90.817-3.637 77.896-9.468zM49.912 70.294s-22.686 5.389-8.033 7.348c6.188.828 18.518.638 30.011-.326 9.39-.789 18.813-2.474 18.813-2.474s-3.308 1.419-5.704 3.053c-23.042 6.061-67.544 3.238-54.731-2.958 10.832-5.239 19.644-4.643 19.644-4.643zm40.697 22.747c23.421-12.167 12.591-23.86 5.032-22.285-1.848.385-2.677.72-2.677.72s.688-1.079 2-1.543c14.953-5.255 26.451 15.503-4.823 23.725 0-.002.359-.327.468-.617z" />
      <path fill={red} d="M76.491 1.587S89.459 14.563 64.188 34.51c-20.266 16.006-4.621 25.13-.007 35.559-11.831-10.673-20.509-20.07-14.688-28.815C58.041 28.42 81.722 22.195 76.491 1.587z" />
      <path fill={blue} d="M52.214 126.021c22.476 1.437 57-.8 57.817-11.436 0 0-1.571 4.032-18.577 7.231-19.186 3.612-42.854 3.191-56.887.874 0 .001 2.875 2.381 17.647 3.331z" />
    </svg>
  );
}

/**
 * Jakarta EE: the official "schooner" mark (wordmark omitted). Paths from the
 * Eclipse Foundation's logo kit (eclipse.org/artwork, jakartaee_color.zip,
 * jakarta_ee_logo_schooner_color_stacked_default.svg). Jakarta EE is a
 * trademark of the Eclipse Foundation.
 */
export function JakartaLogo({ size = "1em", tinted = false, ...rest }: IconProps & { tinted?: boolean }) {
  const c = (hex: string) => (tinted ? hex : "currentColor");
  return (
    <svg viewBox="118 14 296 258" width={size} height={size} aria-hidden {...rest}>
      <path fill={c("#FDB940")} d="M369.5,20.3L307,88.7c-0.8,34.7-9.2,86.9-46,134.7l54.4,13.6C406.1,151.6,369.5,20.3,369.5,20.3z" />
      <path fill={c("#FEB322")} d="M307,88.7c0.5-24-2.6-39.6-2.6-39.6l-137.9,151l94.3,23.6c0.1-0.1,0.1-0.2,0.2-0.3l-62.7-15.7L307,88.7z" />
      <path fill={c("#F98200")} d="M198.4,207.7l62.7,15.7c36.8-47.7,45.2-100,46-134.7L198.4,207.7z" />
      <path fill={c("#1B208B")} d="M285.6,239.1c5.5,0,10.8,0.3,16.1,0.7L123.8,196c0,0,33.1,11,73.1,70.8C218,249.8,249.9,239.1,285.6,239.1z" />
    </svg>
  );
}

export function GitHubIcon(props: IconProps) {
  return <BrandIcon icon={siGithub} {...props} />;
}

/** Icon for a social link label from site.ts. */
export const socialIcon: Record<string, (p: IconProps) => React.ReactElement> = {
  GitHub: GitHubIcon,
  LinkedIn: LinkedInIcon,
};

/**
 * Logo for each toolkit entry. Brand logos come from Simple Icons; tools with
 * official logos missing from Simple Icons (Java, Jakarta EE) are embedded
 * above; REST is not a brand, so it uses a Lucide line icon.
 */
export type ToolIcon =
  | { brand: SimpleIcon }
  | { lucide: LucideIcon; hex: string }
  | { custom: "java" | "jakarta"; hex: string };

export const toolIcons: Record<string, ToolIcon> = {
  "React.js": { brand: siReact },
  "Next.js": { brand: siNextdotjs },
  TypeScript: { brand: siTypescript },
  "Node.js": { brand: siNodedotjs },
  REST: { lucide: Webhook, hex: "D4402A" },
  GraphQL: { brand: siGraphql },
  Java: { custom: "java", hex: "0074BD" },
  "Spring Boot": { brand: siSpringboot },
  "Jakarta EE": { custom: "jakarta", hex: "F98200" },
  PHP: { brand: siPhp },
  Laravel: { brand: siLaravel },
  PostgreSQL: { brand: siPostgresql },
  MySQL: { brand: siMysql },
};

/** Brand colour, or null for near-black brands that would vanish on dark cards. */
export function brandColor(icon: ToolIcon): string | null {
  const hex = "brand" in icon ? icon.brand.hex : icon.hex;
  const n = parseInt(hex, 16);
  const lum = 0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255);
  return lum < 60 ? null : `#${hex}`;
}

export function ToolLogo({
  name,
  size = "1em",
  className,
  tinted = false,
}: {
  name: string;
  size?: string;
  className?: string;
  tinted?: boolean;
}) {
  const icon = toolIcons[name];
  if (!icon) return null;
  if ("brand" in icon) return <BrandIcon icon={icon.brand} size={size} className={className} />;
  if ("custom" in icon) {
    const Logo = icon.custom === "java" ? JavaLogo : JakartaLogo;
    return <Logo size={size} tinted={tinted} className={className} />;
  }
  const L = icon.lucide;
  return <L size={size} strokeWidth={2} className={className} aria-hidden />;
}
