import Image, { type ImageProps } from "next/image";
import fluxIcon from "@/app/icon.png";
import { cx } from "@/utils/cx";

export type FluxLogoProps = Partial<ImageProps>;

export function FluxLogo({
  className,
  alt = "Flux",
  priority = true,
  ...props
}: FluxLogoProps) {
  return (
    <Image
      src={fluxIcon}
      alt={alt}
      priority={priority}
      className={cx("size-8 shrink-0 object-contain", className)}
      {...props}
    />
  );
}
