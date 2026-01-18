import type { IconName } from "@/components/icons/iconMap";
import { IconStatic } from "@/components/icons/IconStatic";

type StatusBadgeProps = {
  label: string;
  icon?: IconName;
};

export function StatusBadge({ label, icon }: StatusBadgeProps) {
  return (
    <span className="inline-flex items-center rounded-full border border-line/80 bg-ink px-2 py-1 text-[0.6rem] uppercase tracking-[0.2em] text-slate">
      {icon && (
        <IconStatic
          name={icon}
          size={12}
          strokeWidth={1.25}
          className="mr-1 text-slate"
        />
      )}
      {label}
    </span>
  );
}
