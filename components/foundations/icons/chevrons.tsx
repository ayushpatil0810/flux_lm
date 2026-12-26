import type { SVGProps } from "react";
import { cx } from "@/utils/cx";
import { ArrowDown01Icon, ArrowRight01Icon, UnfoldMoreIcon } from ".";

export const ChevronDownSmall = ArrowDown01Icon;
export const ChevronUpDownSmall = UnfoldMoreIcon;
export const ChevronSortDown = ArrowDown01Icon;

export function ChevronRightSmall({ className, ...props }: SVGProps<SVGSVGElement>) {
  return <ArrowRight01Icon {...props} className={cx("rtl:rotate-180", className)} />;
}
