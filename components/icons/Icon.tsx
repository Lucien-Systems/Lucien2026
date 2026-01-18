"use client";

import type { IconName } from "@/components/icons/iconMap";
import { iconMap } from "@/components/icons/iconMap";
import { IconMotion } from "@/components/motion/IconMotion";

export type IconProps = {
  name: IconName;
  size?: number;
  strokeWidth?: number;
  className?: string;
  title?: string;
  decorative?: boolean;
  animated?: boolean;
  entrance?: boolean;
};

export function IconStatic({
  name,
  size = 16,
  strokeWidth = 1.5,
  className,
  title,
  decorative = true,
}: Omit<IconProps, "animated" | "entrance">) {
  const IconComponent = iconMap[name];
  const ariaLabel = title ?? name;

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center ${className ?? ""}`}
      style={{ width: size, height: size }}
    >
      <IconComponent
        width={size}
        height={size}
        strokeWidth={strokeWidth}
        color="currentColor"
        aria-hidden={decorative}
        role={decorative ? undefined : "img"}
        aria-label={decorative ? undefined : ariaLabel}
        focusable="false"
        className="block"
        vectorEffect="non-scaling-stroke"
      >
        {title ? <title>{title}</title> : null}
      </IconComponent>
    </span>
  );
}

export function Icon({
  animated = true,
  entrance = true,
  ...rest
}: IconProps) {
  if (!animated) {
    return <IconStatic {...rest} />;
  }

  return (
    <IconMotion
      className={`inline-flex shrink-0 items-center justify-center ${rest.className ?? ""}`}
      entrance={entrance}
    >
      <IconStatic {...rest} className="" />
    </IconMotion>
  );
}
