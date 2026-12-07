import Image from "next/image";
import Link from "next/link";

import { cn } from "@/lib/utils";

interface MarketliftLogoProps {
  size?: "compact" | "default" | "large" | "mark";
  className?: string;
  priority?: boolean;
  inverse?: boolean;
}

const logoSources = {
  compact: {
    src: "/brand/bejesa-logo.svg",
    width: 232,
    height: 64,
  },
  default: {
    src: "/brand/bejesa-logo.svg",
    width: 232,
    height: 64,
  },
  large: {
    src: "/brand/bejesa-logo-full.svg",
    width: 320,
    height: 220,
  },
  mark: {
    src: "/brand/bejesa-mark.svg",
    width: 64,
    height: 64,
  },
} as const;

export function MarketliftLogo({
  size = "default",
  className,
  priority = false,
}: MarketliftLogoProps) {
  const source = logoSources[size];

  return (
    <Link
      href="/"
      aria-label="Bejesa"
      className={cn(
        "inline-flex shrink-0 items-center overflow-hidden rounded-xl bg-ink-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-ink-950",
        size === "compact" && "gap-1",
        size === "large" && "rounded-2xl",
        className,
      )}
    >
      {size === "compact" ? (
        <>
          <Image
            src={logoSources.compact.src}
            alt=""
            width={logoSources.compact.width}
            height={logoSources.compact.height}
            priority={priority}
            className="block h-auto w-32 object-contain min-[375px]:w-38 sm:w-42"
          />
        </>
      ) : (
        <Image
          src={source.src}
          alt="Bejesa"
          width={source.width}
          height={source.height}
          priority={priority}
          className={cn(
            "block h-auto object-contain",
            size === "mark" && "w-11",
            size === "default" && "w-51 sm:w-56.5",
            size === "large" && "w-56.5 sm:w-[256px]",
          )}
        />
      )}
    </Link>
  );
}
