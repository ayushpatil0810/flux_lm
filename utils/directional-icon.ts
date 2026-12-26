import {
  ArrowLeft02Icon,
  ArrowLeft01Icon,
  ArrowRight02Icon,
  ArrowRight01Icon,
  PanelLeftCloseIcon,
  PanelLeftOpenIcon,
} from "@/components/foundations/icons";

/** Navigation glyphs mirror; logos, media controls and trend arrows do not. */
const directionalIcons: ReadonlySet<unknown> = new Set([
  ArrowLeft02Icon, ArrowLeft01Icon, ArrowRight02Icon, ArrowRight01Icon,
  PanelLeftCloseIcon, PanelLeftOpenIcon,
]);

export function directionalIconClass(icon: unknown): string | undefined {
  return directionalIcons.has(icon) ? "rtl:rotate-180" : undefined;
}
