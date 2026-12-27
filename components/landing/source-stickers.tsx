"use client";

import { useId, useState, type ReactNode } from "react";
import { ParallaxLayer } from "@/components/landing/parallax-layer";
import { cx } from "@/utils/cx";

interface GlyphProps {
  className?: string;
}

export function YouTubeGlyph({ className }: GlyphProps) {
  return (
    <svg
      viewBox="0 0 28.57 20"
      className={cx("h-5 w-7 shrink-0", className)}
      aria-hidden="true"
    >
      <path
        d="M27.9727 3.12324C27.6435 1.89323 26.6768 0.926623 25.4468 0.597366C23.2197 2.24288e-07 14.285 0 14.285 0C14.285 0 5.35042 2.24288e-07 3.12323 0.597366C1.89323 0.926623 0.926623 1.89323 0.597366 3.12324C2.24288e-07 5.35042 0 10 0 10C0 10 2.24288e-07 14.6496 0.597366 16.8768C0.926623 18.1068 1.89323 19.0734 3.12323 19.4026C5.35042 20 14.285 20 14.285 20C14.285 20 23.2197 20 25.4468 19.4026C26.6768 19.0734 27.6435 18.1068 27.9727 16.8768C28.5701 14.6496 28.5701 10 28.5701 10C28.5701 10 28.5677 5.35042 27.9727 3.12324Z"
        fill="#FF0000"
      />
      <path
        d="M11.4253 14.2854L18.8477 10.0004L11.4253 5.71533V14.2854Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

export function WordGlyph({ className }: GlyphProps) {
  const uid = useId().replace(/:/g, "");
  const r0 = `${uid}-wd-r0`;
  const l0 = `${uid}-wd-l0`;
  const r1 = `${uid}-wd-r1`;
  const r2 = `${uid}-wd-r2`;
  const l1 = `${uid}-wd-l1`;
  const r3 = `${uid}-wd-r3`;
  const r4 = `${uid}-wd-r4`;
  const r5 = `${uid}-wd-r5`;

  return (
    <svg
      viewBox="0 0 35 36"
      className={cx("size-6 shrink-0", className)}
      aria-hidden="true"
    >
      <defs>
        <radialGradient
          id={r0}
          cx="-619.29"
          cy="488.84"
          fx="-619.29"
          fy="488.84"
          r="1"
          gradientTransform="translate(29495.74 9885.89) scale(47.57 -20.15)"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0.18" stopColor="#1657f4" />
          <stop offset="0.57" stopColor="#0036c4" />
        </radialGradient>
        <linearGradient
          id={l0}
          x1="5"
          y1="97"
          x2="27.97"
          y2="97"
          gradientTransform="translate(0 116) scale(1 -1)"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#66c0ff" />
          <stop offset="0.26" stopColor="#0094f0" />
        </linearGradient>
        <radialGradient
          id={r1}
          cx="-637.72"
          cy="517.98"
          fx="-637.72"
          fy="517.98"
          r="1"
          gradientTransform="translate(-40017.96 -12225.34) rotate(133.55) scale(29.36 -72.32)"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0.14" stopColor="#d471ff" />
          <stop offset="0.83" stopColor="#509df5" stopOpacity="0" />
        </radialGradient>
        <radialGradient
          id={r2}
          cx="-611.76"
          cy="514.18"
          fx="-611.76"
          fy="514.18"
          r="1"
          gradientTransform="translate(-52234.57 11411.47) rotate(90) scale(18.62 -101.65)"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0.28" stopColor="#4f006f" stopOpacity="0" />
          <stop offset="1" stopColor="#4f006f" />
        </radialGradient>
        <linearGradient
          id={l1}
          x1="5"
          y1="107.22"
          x2="35"
          y2="106.72"
          gradientTransform="translate(0 116) scale(1 -1)"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#9deaff" />
          <stop offset="0.2" stopColor="#3bd5ff" />
        </linearGradient>
        <radialGradient
          id={r3}
          cx="-650.27"
          cy="515.34"
          fx="-650.27"
          fy="515.34"
          r="1"
          gradientTransform="translate(-26921.47 -31089.42) rotate(166.85) scale(29.49 -70.64)"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0.06" stopColor="#e4a7fe" />
          <stop offset="0.54" stopColor="#e4a7fe" stopOpacity="0" />
        </radialGradient>
        <radialGradient
          id={r4}
          cx="-600.8"
          cy="515.58"
          fx="-600.8"
          fy="515.58"
          r="1"
          gradientTransform="translate(1363.5 17878.99) rotate(45) scale(22.63 -22.63)"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0.08" stopColor="#367af2" />
          <stop offset="0.87" stopColor="#001a8f" />
        </radialGradient>
        <radialGradient
          id={r5}
          cx="-598.04"
          cy="557.24"
          fx="-598.04"
          fy="557.24"
          r="1"
          gradientTransform="translate(-7105.12 6724.6) rotate(90) scale(11.2 -12.77)"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0.59" stopColor="#2763e5" stopOpacity="0" />
          <stop offset="0.97" stopColor="#58aafe" />
        </radialGradient>
      </defs>
      <path
        d="M5,27.09l14-17.09,16,11.11v11.39c0,1.93-1.57,3.5-3.5,3.5H11c-3.31,0-6-2.69-6-6v-2.91Z"
        fill={`url(#${r0})`}
      />
      <path
        d="M5,15.04c0-2.49,2.01-4.5,4.5-4.5h20.39l5.11-2.54v12.5c0,1.93-1.57,3.5-3.5,3.5H11c-3.31,0-6,2.69-6,6v-14.96Z"
        fill={`url(#${l0})`}
      />
      <path
        d="M5,15.04c0-2.49,2.01-4.5,4.5-4.5h20.39l5.11-2.54v12.5c0,1.93-1.57,3.5-3.5,3.5H11c-3.31,0-6,2.69-6,6v-14.96Z"
        fill={`url(#${r1})`}
        fillOpacity="0.6"
      />
      <path
        d="M5,15.04c0-2.49,2.01-4.5,4.5-4.5h20.39l5.11-2.54v12.5c0,1.93-1.57,3.5-3.5,3.5H11c-3.31,0-6,2.69-6,6v-14.96Z"
        fill={`url(#${r2})`}
        fillOpacity="0.1"
      />
      <path
        d="M5,6C5,2.69,7.69,0,11,0h20.5c1.93,0,3.5,1.57,3.5,3.5v5c0,1.93-1.57,3.5-3.5,3.5H11c-3.31,0-6,2.69-6,6V6Z"
        fill={`url(#${l1})`}
      />
      <path
        d="M5,6C5,2.69,7.69,0,11,0h20.5c1.93,0,3.5,1.57,3.5,3.5v5c0,1.93-1.57,3.5-3.5,3.5H11c-3.31,0-6,2.69-6,6V6Z"
        fill={`url(#${r3})`}
        fillOpacity="0.8"
      />
      <rect
        y="17"
        width="16"
        height="16"
        rx="3.25"
        ry="3.25"
        fill={`url(#${r4})`}
      />
      <rect
        y="17"
        width="16"
        height="16"
        rx="3.25"
        ry="3.25"
        fill={`url(#${r5})`}
        fillOpacity="0.65"
      />
      <path
        d="M13.49,20.43l-1.97,9.14h-2.35s-1.16-5.48-1.16-5.48l-1.22,5.49h-2.38l-1.89-9.14h1.94l1.17,6.03,1.16-6.03h2.38l1.21,6.03,1.14-6.03h1.97Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

export function ExcelGlyph({ className }: GlyphProps) {
  const uid = useId().replace(/:/g, "");
  const r0 = `${uid}-xl-r0`;
  const r1 = `${uid}-xl-r1`;
  const l0 = `${uid}-xl-l0`;
  const l1 = `${uid}-xl-l1`;
  const l2 = `${uid}-xl-l2`;
  const r2 = `${uid}-xl-r2`;
  const l3 = `${uid}-xl-l3`;
  const r3 = `${uid}-xl-r3`;
  const r4 = `${uid}-xl-r4`;
  const r5 = `${uid}-xl-r5`;

  return (
    <svg
      viewBox="0 0 486 500"
      className={cx("size-6 shrink-0", className)}
      aria-hidden="true"
    >
      <defs>
        <radialGradient
          id={r0}
          gradientUnits="userSpaceOnUse"
          cx="-746.659973"
          cy="781.440002"
          fx="-746.659973"
          fy="781.440002"
          r="13.89"
          gradientTransform="matrix(-28.325952,-29.807629,-23.119165,21.979859,-2596.389893,-38900.308594)"
        >
          <stop
            offset="0.06"
            stopColor="rgb(21.568627%,58.431373%,22.352941%)"
            stopOpacity="1"
          />
          <stop
            offset="0.42"
            stopColor="rgb(16.078431%,48.627451%,17.647059%)"
            stopOpacity="1"
          />
          <stop
            offset="0.7"
            stopColor="rgb(8.235294%,33.72549%,10.980392%)"
            stopOpacity="1"
          />
        </radialGradient>
        <radialGradient
          id={r1}
          gradientUnits="userSpaceOnUse"
          cx="-773.190002"
          cy="771.25"
          fx="-773.190002"
          fy="771.25"
          r="13.89"
          gradientTransform="matrix(-11.97612,-11.581371,-8.958526,9.268059,-2155.120117,-15858.879883)"
        >
          <stop
            offset="0"
            stopColor="rgb(2.745098%,23.137255%,6.27451%)"
            stopOpacity="0.698039"
          />
          <stop
            offset="0.99"
            stopColor="rgb(3.137255%,29.019608%,7.45098%)"
            stopOpacity="0"
          />
        </radialGradient>
        <linearGradient
          id={l0}
          gradientUnits="userSpaceOnUse"
          x1="69.43"
          y1="210.330002"
          x2="260.839996"
          y2="210.330002"
          gradientTransform="matrix(1,0,0,-1,0,502)"
        >
          <stop
            offset="0"
            stopColor="rgb(32.156863%,81.960784%,48.627451%)"
            stopOpacity="1"
          />
          <stop
            offset="0.33"
            stopColor="rgb(29.019608%,65.098039%,27.843137%)"
            stopOpacity="1"
          />
        </linearGradient>
        <linearGradient
          id={l1}
          gradientUnits="userSpaceOnUse"
          x1="194.399994"
          y1="335.329987"
          x2="194.399994"
          y2="161.679993"
          gradientTransform="matrix(1,0,0,-1,0,502)"
        >
          <stop
            offset="0"
            stopColor="rgb(16.078431%,52.156863%,18.431373%)"
            stopOpacity="0.301961"
          />
          <stop
            offset="0.5"
            stopColor="rgb(29.019608%,65.098039%,27.843137%)"
            stopOpacity="0"
          />
        </linearGradient>
        <linearGradient
          id={l2}
          gradientUnits="userSpaceOnUse"
          x1="80.489998"
          y1="297.220001"
          x2="311.450012"
          y2="497.540009"
          gradientTransform="matrix(1,0,0,-1,0,502)"
        >
          <stop
            offset="0"
            stopColor="rgb(40%,81.568627%,32.156863%)"
            stopOpacity="1"
          />
          <stop
            offset="1"
            stopColor="rgb(52.156863%,91.372549%,44.705882%)"
            stopOpacity="1"
          />
        </linearGradient>
        <radialGradient
          id={r2}
          gradientUnits="userSpaceOnUse"
          cx="-824.109985"
          cy="810.98999"
          fx="-824.109985"
          fy="810.98999"
          r="13.89"
          gradientTransform="matrix(-9.02,-0.000000000000001105,-0.000000000000002338,19.09,-7120.399902,-15378.69043)"
        >
          <stop
            offset="0.29"
            stopColor="rgb(30.588235%,70.588235%,23.137255%)"
            stopOpacity="1"
          />
          <stop
            offset="1"
            stopColor="rgb(44.705882%,80%,38.039216%)"
            stopOpacity="0"
          />
        </radialGradient>
        <linearGradient
          id={l3}
          gradientUnits="userSpaceOnUse"
          x1="182.110001"
          y1="377"
          x2="69.43"
          y2="377"
          gradientTransform="matrix(1,0,0,-1,0,502)"
        >
          <stop
            offset="0.18"
            stopColor="rgb(75.294118%,87.843137%,45.882353%)"
            stopOpacity="0"
          />
          <stop
            offset="1"
            stopColor="rgb(81.960784%,92.156863%,58.431373%)"
            stopOpacity="1"
          />
        </linearGradient>
        <radialGradient
          id={r3}
          gradientUnits="userSpaceOnUse"
          cx="-769.140015"
          cy="808.900024"
          fx="-769.140015"
          fy="808.900024"
          r="13.89"
          gradientTransform="matrix(-16.907703,-13.681816,13.641123,-16.863449,-23523.369141,3309.709961)"
        >
          <stop
            offset="0.44"
            stopColor="rgb(47.45098%,91.372549%,42.745098%)"
            stopOpacity="1"
          />
          <stop
            offset="1"
            stopColor="rgb(81.568627%,92.156863%,46.27451%)"
            stopOpacity="1"
          />
        </radialGradient>
        <radialGradient
          id={r4}
          gradientUnits="userSpaceOnUse"
          cx="-675.640015"
          cy="793.280029"
          fx="-675.640015"
          fy="793.280029"
          r="13.89"
          gradientTransform="matrix(15.991965,15.997547,45.541533,-45.54797,-25315.849609,47178.179688)"
        >
          <stop
            offset="0"
            stopColor="rgb(12.54902%,65.882353%,36.862745%)"
            stopOpacity="1"
          />
          <stop
            offset="0.94"
            stopColor="rgb(3.529412%,26.666667%,16.470588%)"
            stopOpacity="1"
          />
        </radialGradient>
        <radialGradient
          id={r5}
          gradientUnits="userSpaceOnUse"
          cx="-657.619995"
          cy="853.98999"
          fx="-657.619995"
          fy="853.98999"
          r="13.89"
          gradientTransform="matrix(0.000000000000000686,11.2,12.9,-0.00000000000000079,-10902.849609,7734.799805)"
        >
          <stop
            offset="0.58"
            stopColor="rgb(20%,65.098039%,38.431373%)"
            stopOpacity="0"
          />
          <stop
            offset="0.97"
            stopColor="rgb(59.607843%,94.117647%,69.019608%)"
            stopOpacity="0.301961"
          />
        </radialGradient>
      </defs>
      <path
        fillRule="nonzero"
        fill={`url(#${r0})`}
        d="M 69.429688 159.71875 C 69.429688 125.199219 97.410156 97.21875 131.921875 97.21875 L 486.011719 97.21875 L 486.011719 458.328125 C 486.011719 481.339844 467.359375 500 444.351562 500 L 152.738281 500 C 106.730469 500 69.429688 462.691406 69.429688 416.671875 Z M 69.429688 159.71875 "
      />
      <path
        fillRule="nonzero"
        fill={`url(#${r1})`}
        d="M 69.429688 159.71875 C 69.429688 125.199219 97.410156 97.21875 131.921875 97.21875 L 486.011719 97.21875 L 486.011719 458.328125 C 486.011719 481.339844 467.359375 500 444.351562 500 L 152.738281 500 C 106.730469 500 69.429688 462.691406 69.429688 416.671875 Z M 69.429688 159.71875 "
      />
      <path
        fillRule="nonzero"
        fill={`url(#${l0})`}
        d="M 69.429688 229.171875 C 69.429688 194.648438 97.410156 166.671875 131.921875 166.671875 L 319.378906 166.671875 C 296.371094 166.671875 277.71875 185.328125 277.71875 208.339844 L 277.71875 291.671875 C 277.71875 314.679688 259.070312 333.339844 236.058594 333.339844 L 152.75 333.339844 C 106.738281 333.339844 69.441406 370.648438 69.441406 416.671875 L 69.441406 229.171875 Z M 69.429688 229.171875 "
      />
      <path
        fillRule="nonzero"
        fill={`url(#${l1})`}
        d="M 69.429688 229.171875 C 69.429688 194.648438 97.410156 166.671875 131.921875 166.671875 L 319.378906 166.671875 C 296.371094 166.671875 277.71875 185.328125 277.71875 208.339844 L 277.71875 291.671875 C 277.71875 314.679688 259.070312 333.339844 236.058594 333.339844 L 152.75 333.339844 C 106.738281 333.339844 69.441406 370.648438 69.441406 416.671875 L 69.441406 229.171875 Z M 69.429688 229.171875 "
      />
      <path
        fillRule="nonzero"
        fill={`url(#${l2})`}
        d="M 69.429688 83.328125 C 69.429688 37.308594 106.730469 0 152.738281 0 L 319.371094 0 L 319.371094 166.671875 L 152.738281 166.671875 C 106.730469 166.671875 69.429688 203.980469 69.429688 250 Z M 69.429688 83.328125 "
      />
      <path
        fillRule="nonzero"
        fill={`url(#${r2})`}
        d="M 69.429688 83.328125 C 69.429688 37.308594 106.730469 0 152.738281 0 L 319.371094 0 L 319.371094 166.671875 L 152.738281 166.671875 C 106.730469 166.671875 69.429688 203.980469 69.429688 250 Z M 69.429688 83.328125 "
      />
      <path
        fillRule="nonzero"
        fill={`url(#${l3})`}
        d="M 69.429688 83.328125 C 69.429688 37.308594 106.730469 0 152.738281 0 L 319.371094 0 L 319.371094 166.671875 L 152.738281 166.671875 C 106.730469 166.671875 69.429688 203.980469 69.429688 250 Z M 69.429688 83.328125 "
      />
      <path
        fillRule="nonzero"
        fill={`url(#${r3})`}
        d="M 319.371094 0 L 444.339844 0 C 467.347656 0 486 18.652344 486 41.660156 L 486 125.011719 C 486 148.019531 467.347656 166.671875 444.339844 166.671875 L 319.371094 166.671875 C 296.363281 166.671875 277.710938 148.019531 277.710938 125.011719 L 277.710938 41.660156 C 277.710938 18.652344 296.363281 0 319.371094 0 Z M 319.371094 0 "
      />
      <path
        fillRule="nonzero"
        fill={`url(#${r4})`}
        d="M 45.128906 236.109375 L 177.039062 236.109375 C 201.964844 236.109375 222.171875 256.316406 222.171875 281.238281 L 222.171875 413.199219 C 222.171875 438.125 201.964844 458.328125 177.039062 458.328125 L 45.128906 458.328125 C 20.207031 458.328125 0 438.125 0 413.199219 L 0 281.238281 C 0 256.316406 20.207031 236.109375 45.128906 236.109375 Z M 45.128906 236.109375 "
      />
      <path
        fillRule="nonzero"
        fill={`url(#${r5})`}
        d="M 45.128906 236.109375 L 177.039062 236.109375 C 201.964844 236.109375 222.171875 256.316406 222.171875 281.238281 L 222.171875 413.199219 C 222.171875 438.125 201.964844 458.328125 177.039062 458.328125 L 45.128906 458.328125 C 20.207031 458.328125 0 438.125 0 413.199219 L 0 281.238281 C 0 256.316406 20.207031 236.109375 45.128906 236.109375 Z M 45.128906 236.109375 "
      />
      <path
        fillRule="nonzero"
        fill="#FFFFFF"
        d="M 169.480469 410.710938 L 135.230469 410.710938 L 113.730469 370.238281 C 112.960938 368.820312 112.371094 367.699219 111.960938 366.871094 C 111.609375 365.988281 111.21875 364.980469 110.808594 363.859375 L 110.460938 363.859375 C 109.929688 365.28125 109.429688 366.429688 108.960938 367.308594 C 108.488281 368.199219 107.929688 369.289062 107.28125 370.589844 L 84.980469 410.699219 L 52.679688 410.699219 L 91.441406 347.121094 L 55.339844 283.71875 L 89.140625 283.71875 L 108.25 319.851562 C 109.019531 321.328125 109.671875 322.628906 110.199219 323.75 C 110.789062 324.808594 111.378906 326.078125 111.96875 327.558594 L 112.320312 327.558594 C 113.140625 325.851562 113.789062 324.488281 114.269531 323.488281 C 114.800781 322.488281 115.511719 321.160156 116.390625 319.511719 L 136.210938 283.738281 L 168.421875 283.738281 L 131.789062 346.171875 L 169.488281 410.71875 Z M 169.480469 410.710938 "
      />
    </svg>
  );
}

export function PowerPointGlyph({ className }: GlyphProps) {
  const uid = useId().replace(/:/g, "");
  const l0 = `${uid}-ppt-l0`;
  const r0 = `${uid}-ppt-r0`;
  const r1 = `${uid}-ppt-r1`;
  const l1 = `${uid}-ppt-l1`;
  const r2 = `${uid}-ppt-r2`;
  const r3 = `${uid}-ppt-r3`;
  const r4 = `${uid}-ppt-r4`;
  const r5 = `${uid}-ppt-r5`;
  const r6 = `${uid}-ppt-r6`;
  const r7 = `${uid}-ppt-r7`;

  return (
    <svg
      viewBox="60 78.75 581.25 562.5"
      className={cx("size-6 shrink-0", className)}
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id={l0}
          gradientUnits="userSpaceOnUse"
          x1="22.096001"
          y1="4.05626"
          x2="-0.876391"
          y2="26.0329"
          gradientTransform="matrix(15,0,0,15,0,0)"
        >
          <stop
            offset="0.0582736"
            stopColor="rgb(100%,49.803922%,28.235294%)"
            stopOpacity="1"
          />
          <stop
            offset="1"
            stopColor="rgb(89.803922%,28.627451%,35.686275%)"
            stopOpacity="1"
          />
        </linearGradient>
        <radialGradient
          id={r0}
          gradientUnits="userSpaceOnUse"
          cx="0"
          cy="0"
          fx="0"
          fy="0"
          r="1"
          gradientTransform="matrix(-399.288723,399.288723,-672.056545,-672.056545,471.141014,241.960487)"
        >
          <stop
            offset="0.151523"
            stopColor="rgb(66.666667%,11.372549%,17.647059%)"
            stopOpacity="1"
          />
          <stop
            offset="0.380855"
            stopColor="rgb(81.960784%,16.862745%,9.411765%)"
            stopOpacity="0.439216"
          />
          <stop
            offset="0.601996"
            stopColor="rgb(100%,23.529412%,0%)"
            stopOpacity="0"
          />
        </radialGradient>
        <radialGradient
          id={r1}
          gradientUnits="userSpaceOnUse"
          cx="0"
          cy="0"
          fx="0"
          fy="0"
          r="1"
          gradientTransform="matrix(484.012072,-228.617844,414.174468,876.858248,-19.41075,588.617992)"
        >
          <stop
            offset="0.4067"
            stopColor="rgb(100%,40%,98.431373%)"
            stopOpacity="0.501961"
          />
          <stop
            offset="1"
            stopColor="rgb(91.764706%,23.921569%,0.392157%)"
            stopOpacity="0"
          />
        </radialGradient>
        <linearGradient
          id={l1}
          gradientUnits="userSpaceOnUse"
          x1="27.549299"
          y1="28.1723"
          x2="47.729"
          y2="13.2157"
          gradientTransform="matrix(15,0,0,15,0,0)"
        >
          <stop
            offset="0.310768"
            stopColor="rgb(100%,43.137255%,18.823529%)"
            stopOpacity="1"
          />
          <stop
            offset="0.634576"
            stopColor="rgb(100%,62.745098%,36.078431%)"
            stopOpacity="1"
          />
        </linearGradient>
        <radialGradient
          id={r2}
          gradientUnits="userSpaceOnUse"
          cx="0"
          cy="0"
          fx="0"
          fy="0"
          r="1"
          gradientTransform="matrix(355.857605,74.568775,-71.089695,339.254713,312.756014,393.631496)"
        >
          <stop
            offset="0.78593"
            stopColor="rgb(100%,62.745098%,36.078431%)"
            stopOpacity="0"
          />
          <stop
            offset="0.904889"
            stopColor="rgb(100%,80.784314%,51.764706%)"
            stopOpacity="1"
          />
        </radialGradient>
        <radialGradient
          id={r3}
          gradientUnits="userSpaceOnUse"
          cx="0"
          cy="0"
          fx="0"
          fy="0"
          r="1"
          gradientTransform="matrix(307.211443,-201.015927,192.233827,293.789814,369.794998,355.780506)"
        >
          <stop
            offset="0.295239"
            stopColor="rgb(100%,60%,91.372549%)"
            stopOpacity="0.8"
          />
          <stop
            offset="0.727968"
            stopColor="rgb(100%,60%,91.372549%)"
            stopOpacity="0"
          />
        </radialGradient>
        <radialGradient
          id={r4}
          gradientUnits="userSpaceOnUse"
          cx="0"
          cy="0"
          fx="0"
          fy="0"
          r="1"
          gradientTransform="matrix(257.143156,-294.39511,268.864458,234.843083,328.567486,398.717995)"
        >
          <stop
            offset="0"
            stopColor="rgb(99.215686%,43.137255%,97.647059%)"
            stopOpacity="1"
          />
          <stop
            offset="0.637205"
            stopColor="rgb(100%,60%,26.666667%)"
            stopOpacity="1"
          />
          <stop
            offset="0.85186"
            stopColor="rgb(98.823529%,76.862745%,47.45098%)"
            stopOpacity="1"
          />
        </radialGradient>
        <radialGradient
          id={r5}
          gradientUnits="userSpaceOnUse"
          cx="0"
          cy="0"
          fx="0"
          fy="0"
          r="1"
          gradientTransform="matrix(-29.045837,196.819309,-444.814842,-65.644064,302.984991,115.919852)"
        >
          <stop
            offset="0.144283"
            stopColor="rgb(100%,55.294118%,7.45098%)"
            stopOpacity="1"
          />
          <stop
            offset="0.537266"
            stopColor="rgb(100%,49.803922%,16.078431%)"
            stopOpacity="0"
          />
        </radialGradient>
        <radialGradient
          id={r6}
          gradientUnits="userSpaceOnUse"
          cx="0"
          cy="0"
          fx="0"
          fy="0"
          r="1"
          gradientTransform="matrix(239.999814,239.999814,-239.999814,239.999814,59.97075,345)"
        >
          <stop
            offset="0"
            stopColor="rgb(97.254902%,9.803922%,24.313725%)"
            stopOpacity="1"
          />
          <stop
            offset="0.939062"
            stopColor="rgb(57.254902%,2.352941%,8.627451%)"
            stopOpacity="1"
          />
        </radialGradient>
        <radialGradient
          id={r7}
          gradientUnits="userSpaceOnUse"
          cx="0"
          cy="0"
          fx="0"
          fy="0"
          r="1"
          gradientTransform="matrix(0.000000000000010287,167.999997,-191.25,0.000000000000011711,179.970002,488.999977)"
        >
          <stop
            offset="0.575893"
            stopColor="rgb(100%,69.019608%,33.333333%)"
            stopOpacity="0"
          />
          <stop
            offset="0.973806"
            stopColor="rgb(100%,94.901961%,74.509804%)"
            stopOpacity="0.301961"
          />
        </radialGradient>
      </defs>
      <path
        fillRule="nonzero"
        fill={`url(#${l0})`}
        d="M 641.199219 360 C 641.199219 204.667969 515.292969 78.75 359.976562 78.75 C 204.660156 78.75 78.75 204.667969 78.75 360 C 78.75 515.332031 204.660156 641.25 359.976562 641.25 C 515.292969 641.25 641.199219 515.332031 641.199219 360 Z M 641.199219 360 "
      />
      <path
        fillRule="nonzero"
        fill={`url(#${r0})`}
        d="M 641.199219 360 C 641.199219 204.667969 515.292969 78.75 359.976562 78.75 C 204.660156 78.75 78.75 204.667969 78.75 360 C 78.75 515.332031 204.660156 641.25 359.976562 641.25 C 515.292969 641.25 641.199219 515.332031 641.199219 360 Z M 641.199219 360 "
      />
      <path
        fillRule="nonzero"
        fill={`url(#${r1})`}
        d="M 641.199219 360 C 641.199219 204.667969 515.292969 78.75 359.976562 78.75 C 204.660156 78.75 78.75 204.667969 78.75 360 C 78.75 515.332031 204.660156 641.25 359.976562 641.25 C 515.292969 641.25 641.199219 515.332031 641.199219 360 Z M 641.199219 360 "
      />
      <path
        fillRule="nonzero"
        fill={`url(#${l1})`}
        d="M 360.015625 78.75 C 515.328125 78.753906 641.234375 204.671875 641.234375 360 C 641.234375 411.671875 627.273438 460.070312 602.960938 501.679688 L 607.53125 491.558594 C 635.363281 429.761719 590.125 359.832031 522.347656 359.882812 L 410.417969 359.96875 C 382.59375 359.992188 360.015625 337.433594 360.015625 309.609375 L 360.015625 197.476562 C 360.011719 129.671875 290.003906 84.484375 228.222656 112.410156 L 219.226562 116.484375 C 260.632812 92.492188 308.71875 78.75 360.015625 78.75 Z M 360.015625 78.75 "
      />
      <path
        fillRule="nonzero"
        fill={`url(#${r2})`}
        d="M 360.015625 78.75 C 515.328125 78.753906 641.234375 204.671875 641.234375 360 C 641.234375 411.671875 627.273438 460.070312 602.960938 501.679688 L 607.53125 491.558594 C 635.363281 429.761719 590.125 359.832031 522.347656 359.882812 L 410.417969 359.96875 C 382.59375 359.992188 360.015625 337.433594 360.015625 309.609375 L 360.015625 197.476562 C 360.011719 129.671875 290.003906 84.484375 228.222656 112.410156 L 219.226562 116.484375 C 260.632812 92.492188 308.71875 78.75 360.015625 78.75 Z M 360.015625 78.75 "
      />
      <path
        fillRule="nonzero"
        fill={`url(#${r3})`}
        d="M 360.015625 78.75 C 515.328125 78.753906 641.234375 204.671875 641.234375 360 C 641.234375 411.671875 627.273438 460.070312 602.960938 501.679688 L 607.53125 491.558594 C 635.363281 429.761719 590.125 359.832031 522.347656 359.882812 L 410.417969 359.96875 C 382.59375 359.992188 360.015625 337.433594 360.015625 309.609375 L 360.015625 197.476562 C 360.011719 129.671875 290.003906 84.484375 228.222656 112.410156 L 219.226562 116.484375 C 260.632812 92.492188 308.71875 78.75 360.015625 78.75 Z M 360.015625 78.75 "
      />
      <path
        fillRule="nonzero"
        fill={`url(#${r4})`}
        d="M 360.015625 78.75 C 515.328125 78.753906 641.234375 204.671875 641.234375 360 C 641.234375 411.671875 627.273438 460.070312 602.960938 501.679688 L 607.53125 491.558594 C 635.363281 429.761719 590.125 359.832031 522.347656 359.882812 L 410.417969 359.96875 C 382.59375 359.992188 360.015625 337.433594 360.015625 309.609375 L 360.015625 197.476562 C 360.011719 129.671875 290.003906 84.484375 228.222656 112.410156 L 219.226562 116.484375 C 260.632812 92.492188 308.71875 78.75 360.015625 78.75 Z M 360.015625 78.75 "
      />
      <path
        fillRule="nonzero"
        fill={`url(#${r5})`}
        d="M 360.015625 78.75 C 515.328125 78.753906 641.234375 204.671875 641.234375 360 C 641.234375 411.671875 627.273438 460.070312 602.960938 501.679688 L 607.53125 491.558594 C 635.363281 429.761719 590.125 359.832031 522.347656 359.882812 L 410.417969 359.96875 C 382.59375 359.992188 360.015625 337.433594 360.015625 309.609375 L 360.015625 197.476562 C 360.011719 129.671875 290.003906 84.484375 228.222656 112.410156 L 219.226562 116.484375 C 260.632812 92.492188 308.71875 78.75 360.015625 78.75 Z M 360.015625 78.75 "
      />
      <path
        fillRule="nonzero"
        fill={`url(#${r6})`}
        d="M 108.75 345 L 251.25 345 C 278.175781 345 300 366.824219 300 393.75 L 300 536.25 C 300 563.175781 278.175781 585 251.25 585 L 108.75 585 C 81.824219 585 60 563.175781 60 536.25 L 60 393.75 C 60 366.824219 81.824219 345 108.75 345 Z M 108.75 345 "
      />
      <path
        fillRule="nonzero"
        fill={`url(#${r7})`}
        d="M 108.75 345 L 251.25 345 C 278.175781 345 300 366.824219 300 393.75 L 300 536.25 C 300 563.175781 278.175781 585 251.25 585 L 108.75 585 C 81.824219 585 60 563.175781 60 536.25 L 60 393.75 C 60 366.824219 81.824219 345 108.75 345 Z M 108.75 345 "
      />
      <path
        fillRule="nonzero"
        fill="#FFFFFF"
        d="M 168.292969 488.90625 L 168.292969 533.570312 L 137.417969 533.570312 L 137.417969 396.425781 L 185.117188 396.425781 C 202.195312 396.425781 215.195312 400.15625 224.117188 407.617188 C 233.105469 415.074219 237.597656 426.136719 237.597656 440.800781 C 237.597656 455.914062 232.5625 467.707031 222.492188 476.1875 C 212.488281 484.667969 199.039062 488.90625 182.152344 488.90625 Z M 168.292969 420.144531 L 168.292969 465.1875 L 181.199219 465.1875 C 188.84375 465.1875 194.742188 463.183594 198.882812 459.164062 C 203.023438 455.148438 205.097656 449.378906 205.097656 441.855469 C 205.097656 434.90625 203.054688 429.550781 198.976562 425.785156 C 194.960938 422.023438 189.195312 420.144531 181.675781 420.144531 Z M 168.292969 420.144531 "
      />
    </svg>
  );
}

export function PdfGlyph({ className }: GlyphProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={cx("size-6 shrink-0", className)}
      aria-hidden="true"
    >
      <path
        d="M6 4.5C6 3.12 7.12 2 8.5 2H19.5L26 8.5V27.5C26 28.88 24.88 30 23.5 30H8.5C7.12 30 6 28.88 6 27.5V4.5Z"
        fill="#FDE8EA"
        stroke="#E12D39"
        strokeWidth="1.5"
      />
      <path d="M19 2V7.5C19 8.33 19.67 9 20.5 9H26" fill="#F8B4B8" />
      <rect x="4" y="15.5" width="24" height="9" rx="2.5" fill="#E12D39" />
      <text
        x="16"
        y="22.1"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="6.8"
        fontWeight="700"
        fontFamily="var(--font-inter), sans-serif"
      >
        PDF
      </text>
    </svg>
  );
}

export function WebGlyph({ className }: GlyphProps) {
  const uid = useId().replace(/:/g, "");
  const sphere = `${uid}-web-sphere`;
  const clip = `${uid}-web-clip`;

  return (
    <svg
      viewBox="0 0 36 36"
      className={cx("size-6 shrink-0", className)}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={sphere} cx="34%" cy="26%" r="78%">
          <stop offset="0%" stopColor="#5EE0FF" />
          <stop offset="45%" stopColor="#2667FF" />
          <stop offset="100%" stopColor="#1438B8" />
        </radialGradient>
        <clipPath id={clip}>
          <circle cx="18" cy="18" r="15.5" />
        </clipPath>
      </defs>

      <circle cx="18" cy="18" r="15.5" fill={`url(#${sphere})`} />

      <g clipPath={`url(#${clip})`}>
        <ellipse
          cx="18"
          cy="18"
          rx="7.5"
          ry="15.5"
          fill="none"
          stroke="#FFFFFF"
          strokeOpacity="0.82"
          strokeWidth="1.75"
        />
        <line
          x1="2.5"
          y1="18"
          x2="33.5"
          y2="18"
          stroke="#FFFFFF"
          strokeOpacity="0.82"
          strokeWidth="1.75"
        />
        <path
          d="M 4.5 11.5 Q 18 14.2 31.5 11.5"
          fill="none"
          stroke="#FFFFFF"
          strokeOpacity="0.48"
          strokeWidth="1.4"
        />
        <path
          d="M 4.5 24.5 Q 18 21.8 31.5 24.5"
          fill="none"
          stroke="#FFFFFF"
          strokeOpacity="0.48"
          strokeWidth="1.4"
        />
      </g>
    </svg>
  );
}

export function NotesGlyph({ className }: GlyphProps) {
  const uid = useId().replace(/:/g, "");
  const paper = `${uid}-notes-paper`;
  const header = `${uid}-notes-header`;
  const flap = `${uid}-notes-flap`;
  const clip = `${uid}-notes-clip`;

  return (
    <svg
      viewBox="0 0 36 36"
      className={cx("size-6 shrink-0", className)}
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id={paper}
          x1="5"
          y1="4"
          x2="31"
          y2="31"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="55%" stopColor="#FACC15" />
          <stop offset="100%" stopColor="#EAB308" />
        </linearGradient>
        <linearGradient
          id={header}
          x1="5"
          y1="4"
          x2="31"
          y2="10.5"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#EA580C" />
        </linearGradient>
        <linearGradient
          id={flap}
          x1="22.5"
          y1="22.5"
          x2="31"
          y2="31"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FFFBEB" />
          <stop offset="100%" stopColor="#FDE047" />
        </linearGradient>
        <clipPath id={clip}>
          <path d="M 5 9.5 C 5 6.46 7.46 4 10.5 4 H 25.5 C 28.54 4 31 6.46 31 9.5 V 22.5 L 22.5 31 H 10.5 C 7.46 31 5 28.54 5 25.5 Z" />
        </clipPath>
      </defs>

      <path
        d="M 5 9.5 C 5 6.46 7.46 4 10.5 4 H 25.5 C 28.54 4 31 6.46 31 9.5 V 22.5 L 22.5 31 H 10.5 C 7.46 31 5 28.54 5 25.5 Z"
        fill={`url(#${paper})`}
      />

      <g clipPath={`url(#${clip})`}>
        <rect x="5" y="4" width="26" height="6.5" fill={`url(#${header})`} />
        <rect
          x="10"
          y="15.5"
          width="16"
          height="2.4"
          rx="1.2"
          fill="#92400E"
          fillOpacity="0.72"
        />
        <rect
          x="10"
          y="21"
          width="11"
          height="2.4"
          rx="1.2"
          fill="#92400E"
          fillOpacity="0.48"
        />
      </g>

      <path
        d="M 22.5 31 V 25 C 22.5 23.62 23.62 22.5 25 22.5 H 31 L 22.5 31 Z"
        fill={`url(#${flap})`}
      />
    </svg>
  );
}

const ARC_ITEMS = [
  {
    id: "pdf",
    label: "PDF",
    x: 44.4,
    y: 217.0,
    ix: 87.0,
    iy: 224.7,
    left: "4.95%",
    top: "77.5%",
    tilt: "-rotate-12",
    mobileOffset: "translate-y-3 -rotate-6",
    delay: "260ms",
    parallaxOffset: -34,
    desktopIcon: <PdfGlyph className="size-10" />,
    mobileIcon: <PdfGlyph className="size-7 sm:size-8" />,
  },
  {
    id: "word",
    label: "Word",
    x: 124.7,
    y: 122.4,
    ix: 158.9,
    iy: 142.6,
    left: "13.92%",
    top: "43.7%",
    tilt: "-rotate-8",
    mobileOffset: "translate-y-1.5 -rotate-4",
    delay: "190ms",
    parallaxOffset: -24,
    desktopIcon: <WordGlyph className="size-10" />,
    mobileIcon: <WordGlyph className="size-7 sm:size-8" />,
  },
  {
    id: "excel",
    label: "Excel",
    x: 265.6,
    y: 56.7,
    ix: 284.9,
    iy: 85.5,
    left: "29.64%",
    top: "20.25%",
    tilt: "-rotate-4",
    mobileOffset: "translate-y-0.5 -rotate-2",
    delay: "120ms",
    parallaxOffset: -16,
    desktopIcon: <ExcelGlyph className="size-10" />,
    mobileIcon: <ExcelGlyph className="size-7 sm:size-8" />,
  },
  {
    id: "youtube",
    label: "YouTube",
    x: 448.0,
    y: 32.0,
    ix: 448.0,
    iy: 64.0,
    left: "50%",
    top: "11.43%",
    tilt: "rotate-0",
    mobileOffset: "translate-y-0 rotate-0",
    delay: "50ms",
    parallaxOffset: -10,
    desktopIcon: <YouTubeGlyph className="h-7 w-10" />,
    mobileIcon: <YouTubeGlyph className="h-5 w-7 sm:h-6 sm:w-8" />,
  },
  {
    id: "slides",
    label: "PowerPoint",
    x: 630.4,
    y: 56.7,
    ix: 611.1,
    iy: 85.5,
    left: "70.36%",
    top: "20.25%",
    tilt: "rotate-4",
    mobileOffset: "translate-y-0.5 rotate-2",
    delay: "120ms",
    parallaxOffset: -16,
    desktopIcon: <PowerPointGlyph className="size-10" />,
    mobileIcon: <PowerPointGlyph className="size-7 sm:size-8" />,
  },
  {
    id: "web",
    label: "Web",
    x: 771.3,
    y: 122.4,
    ix: 737.1,
    iy: 142.6,
    left: "86.08%",
    top: "43.7%",
    tilt: "rotate-8",
    mobileOffset: "translate-y-1.5 rotate-4",
    delay: "190ms",
    parallaxOffset: -24,
    desktopIcon: <WebGlyph className="size-10" />,
    mobileIcon: <WebGlyph className="size-7 sm:size-8" />,
  },
  {
    id: "notes",
    label: "Notes",
    x: 851.6,
    y: 217.0,
    ix: 809.0,
    iy: 224.7,
    left: "95.05%",
    top: "77.5%",
    tilt: "rotate-12",
    mobileOffset: "translate-y-3 rotate-6",
    delay: "260ms",
    parallaxOffset: -34,
    desktopIcon: <NotesGlyph className="size-10" />,
    mobileIcon: <NotesGlyph className="size-7 sm:size-8" />,
  },
] as const;

/** Redesigned concentric orbital semicircular arc framing the hero heading. */
export function HeroStickerArc({ children }: { children: ReactNode }) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const hasHover = hoveredIdx !== null;
  const uid = useId().replace(/:/g, "");
  const fadeOuterId = `${uid}-fade-outer`;
  const fadeMidId = `${uid}-fade-mid`;
  const fadeInnerId = `${uid}-fade-inner`;
  const glowId = `${uid}-glow`;
  const sweepId = `${uid}-sweep`;
  const mobileFadeId = `${uid}-mobile-fade`;

  return (
    <div className="relative mx-auto w-full max-w-4xl">
      {/* Desktop concentric orbital arc */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 hidden h-[280px] overflow-visible lg:block"
      >
        <ParallaxLayer mode="hero" offset={36} className="absolute inset-0 size-full">
          <svg
            aria-hidden="true"
            viewBox="0 0 896 280"
            fill="none"
            className="absolute inset-0 size-full overflow-visible"
          >
          <defs>
            <linearGradient
              id={fadeOuterId}
              x1="0"
              y1="0"
              x2="0"
              y2="276"
              gradientUnits="userSpaceOnUse"
            >
              <stop
                offset="0%"
                stopColor="var(--color-border-button-hover)"
                stopOpacity="0.95"
              />
              <stop
                offset="68%"
                stopColor="var(--color-border-button-hover)"
                stopOpacity="0.55"
              />
              <stop
                offset="100%"
                stopColor="var(--color-border-button-hover)"
                stopOpacity="0"
              />
            </linearGradient>
            <linearGradient
              id={fadeMidId}
              x1="0"
              y1="0"
              x2="0"
              y2="276"
              gradientUnits="userSpaceOnUse"
            >
              <stop
                offset="0%"
                stopColor="var(--color-separator-border-strong)"
                stopOpacity="0.95"
              />
              <stop
                offset="68%"
                stopColor="var(--color-separator-border-strong)"
                stopOpacity="0.55"
              />
              <stop
                offset="100%"
                stopColor="var(--color-separator-border-strong)"
                stopOpacity="0"
              />
            </linearGradient>
            <linearGradient
              id={fadeInnerId}
              x1="0"
              y1="0"
              x2="0"
              y2="276"
              gradientUnits="userSpaceOnUse"
            >
              <stop
                offset="0%"
                stopColor="var(--color-separator-border)"
                stopOpacity="0.95"
              />
              <stop
                offset="68%"
                stopColor="var(--color-separator-border)"
                stopOpacity="0.55"
              />
              <stop
                offset="100%"
                stopColor="var(--color-separator-border)"
                stopOpacity="0"
              />
            </linearGradient>
            <radialGradient
              id={glowId}
              cx="448"
              cy="240"
              r="340"
              gradientUnits="userSpaceOnUse"
            >
              <stop
                offset="0%"
                stopColor="var(--color-accent-600)"
                stopOpacity="0.06"
              />
              <stop
                offset="100%"
                stopColor="var(--color-accent-600)"
                stopOpacity="0"
              />
            </radialGradient>
            <linearGradient
              id={sweepId}
              x1="32"
              y1="0"
              x2="864"
              y2="0"
              gradientUnits="userSpaceOnUse"
            >
              <stop
                offset="0%"
                stopColor="var(--color-accent-600)"
                stopOpacity="0.15"
              />
              <stop
                offset="50%"
                stopColor="var(--color-accent-600)"
                stopOpacity="0.85"
              />
              <stop
                offset="100%"
                stopColor="var(--color-accent-600)"
                stopOpacity="0.15"
              />
            </linearGradient>
          </defs>

          {/* Soft ambient semicircular wash */}
          <path
            d="M 32 276 A 416 244 0 0 1 864 276 Z"
            fill={`url(#${glowId})`}
          />

          {/* Outer precision dotted ring */}
          <path
            d="M 6 276 A 442 262 0 0 1 890 276"
            stroke={`url(#${fadeOuterId})`}
            strokeWidth="1.25"
            strokeDasharray="1.5 9"
            strokeLinecap="round"
            opacity="0.7"
          />

          {/* Primary continuous orbital track */}
          <path
            d="M 32 276 A 416 244 0 0 1 864 276"
            stroke={`url(#${fadeMidId})`}
            strokeWidth="1.25"
          />

          {/* Animated cobalt light sweep along the primary track */}
          <path
            d="M 32 276 A 416 244 0 0 1 864 276"
            pathLength={100}
            stroke={`url(#${sweepId})`}
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeDasharray="16 84"
            className="flux-arc-sweep"
          />

          {/* Inner whisper contour */}
          <path
            d="M 76 276 A 372 212 0 0 1 820 276"
            stroke={`url(#${fadeInnerId})`}
            strokeWidth="1"
          />

          {/* Radial anchor ticks & inner dots */}
          {ARC_ITEMS.map((item, idx) => {
            const isActive = hoveredIdx === idx;
            return (
              <g
                key={item.id}
                className={cx(
                  "transition-[color,opacity] duration-200 motion-reduce:transition-none",
                  isActive
                    ? "text-accent-600 opacity-90"
                    : "text-separator-border-strong opacity-45",
                )}
              >
                <line
                  x1={item.x}
                  y1={item.y}
                  x2={item.ix}
                  y2={item.iy}
                  stroke="currentColor"
                  strokeWidth={isActive ? 1.5 : 1}
                />
                <circle
                  cx={item.ix}
                  cy={item.iy}
                  r={isActive ? 2.5 : 1.75}
                  fill="currentColor"
                />
              </g>
            );
          })}
          </svg>
        </ParallaxLayer>

        {/* Interactive bare icons positioned dead-center along the ellipse */}
        <div
          className="pointer-events-auto relative size-full"
          onMouseLeave={() => setHoveredIdx(null)}
        >
          {ARC_ITEMS.map((item, idx) => {
            const isActive = hoveredIdx === idx;
            const isDimmed = hasHover && !isActive;

            return (
              <div
                key={item.id}
                style={{ left: item.left, top: item.top }}
                className="absolute -translate-x-1/2 -translate-y-1/2"
              >
                <ParallaxLayer mode="hero" offset={item.parallaxOffset}>
                  <button
                    type="button"
                    aria-label={item.label}
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onFocus={() => setHoveredIdx(idx)}
                    onBlur={() => setHoveredIdx(null)}
                    className="group focus-visible:ring-border-focus-ring relative cursor-pointer rounded-xl p-1 outline-none focus-visible:ring-2"
                  >
                    <span
                      className={cx(
                        "text-caption-2-medium text-text-secondary pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none",
                        isActive
                          ? "translate-y-0 opacity-100"
                          : "translate-y-1 opacity-0",
                      )}
                    >
                      {item.label}
                    </span>
                    <span
                      className={cx(
                        "flux-arc-pop inline-flex items-center justify-center drop-shadow-[0_6px_12px_rgb(0_0_0/0.14)] transition-[transform,opacity,filter] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                        isActive
                          ? "-translate-y-1 scale-120 rotate-0 drop-shadow-[0_12px_20px_rgb(0_0_0/0.22)]"
                          : item.tilt,
                        isDimmed && "opacity-45",
                      )}
                      style={{ animationDelay: item.delay }}
                    >
                      {item.desktopIcon}
                    </span>
                  </button>
                </ParallaxLayer>
              </div>
            );
          })}
        </div>
      </div>

      {/* Mobile & tablet curved mini-arc */}
      <div
        aria-hidden="true"
        className="relative mx-auto mb-7 max-w-md pt-3 pb-1 lg:hidden"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 360 44"
          fill="none"
          className="pointer-events-none absolute inset-x-0 top-1 h-11 w-full"
        >
          <defs>
            <linearGradient
              id={mobileFadeId}
              x1="16"
              y1="0"
              x2="344"
              y2="0"
              gradientUnits="userSpaceOnUse"
            >
              <stop
                offset="0%"
                stopColor="var(--color-separator-border-strong)"
                stopOpacity="0"
              />
              <stop
                offset="50%"
                stopColor="var(--color-separator-border-strong)"
                stopOpacity="0.85"
              />
              <stop
                offset="100%"
                stopColor="var(--color-separator-border-strong)"
                stopOpacity="0"
              />
            </linearGradient>
          </defs>
          <path
            d="M 16 36 Q 180 4 344 36"
            stroke={`url(#${mobileFadeId})`}
            strokeWidth="1.25"
          />
        </svg>

        <div className="relative grid grid-cols-7 items-center justify-items-center">
          {ARC_ITEMS.map((item) => (
            <div
              key={item.id}
              title={item.label}
              className={cx(
                "drop-shadow-[0_4px_10px_rgb(0_0_0/0.12)]",
                item.mobileOffset,
              )}
            >
              <div
                className="flux-arc-pop"
                style={{ animationDelay: item.delay }}
              >
                {item.mobileIcon}
              </div>
            </div>
          ))}
        </div>
      </div>

      <ParallaxLayer
        mode="hero"
        offset={14}
        className="relative z-10 mx-auto flex max-w-xl flex-col items-center text-center lg:pt-28 lg:pb-4"
      >
        {children}
      </ParallaxLayer>
    </div>
  );
}

/** Flanking bare source icons on the closing banner. */
export function ClosingStickers() {
  return (
    <div aria-hidden="true" className="pointer-events-none hidden md:block">
      <div className="absolute start-10 top-10 lg:start-16 lg:top-12">
        <ParallaxLayer offset={-28}>
          <div className="-rotate-12 drop-shadow-[0_8px_16px_rgb(0_0_0/0.22)]">
            <YouTubeGlyph className="h-8 w-12" />
          </div>
        </ParallaxLayer>
      </div>
      <div className="absolute start-14 bottom-10 lg:start-24 lg:bottom-12">
        <ParallaxLayer offset={22}>
          <div className="rotate-6 drop-shadow-[0_8px_16px_rgb(0_0_0/0.22)]">
            <WordGlyph className="size-11" />
          </div>
        </ParallaxLayer>
      </div>
      <div className="absolute end-10 top-11 lg:end-16 lg:top-13">
        <ParallaxLayer offset={-24}>
          <div className="rotate-10 drop-shadow-[0_8px_16px_rgb(0_0_0/0.22)]">
            <PdfGlyph className="size-11" />
          </div>
        </ParallaxLayer>
      </div>
      <div className="absolute end-14 bottom-10 lg:end-24 lg:bottom-12">
        <ParallaxLayer offset={26}>
          <div className="-rotate-6 drop-shadow-[0_8px_16px_rgb(0_0_0/0.22)]">
            <ExcelGlyph className="size-11" />
          </div>
        </ParallaxLayer>
      </div>
    </div>
  );
}
