import type { SVGProps } from "react";
import { cx } from "@/utils/cx";
import { ArrowDown01Icon, ArrowRight01Icon, UnfoldMoreIcon } from ".";

export const ChevronDownSmall = ArrowDown01Icon;
export const ChevronUpDownSmall = UnfoldMoreIcon;
const ChevronSortDown = ArrowDown01Icon;

function ChevronRightSmall({ className, ...props }: SVGProps<SVGSVGElement>) {
  return <ArrowRight01Icon {...props} className={cx("rtl:rotate-180", className)} />;
}
