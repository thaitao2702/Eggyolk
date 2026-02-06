import React from 'react';

export interface SVGIconProps {
  width?: number;
  height?: number;
  fill?: string;
  stroke?: string;
  className?: string;
}

export const Coffee = ({ width = 32, height = 32, fill = "#E4E4E7", className }: SVGIconProps) => (
  <svg width={width} height={height} viewBox="0 0 32 32" fill="none" className={className}>
    <path
      d="M24 14V20C24 22.2091 22.2091 24 20 24H12C9.79086 24 8 22.2091 8 20V14M24 14H26C27.1046 14 28 13.1046 28 12V10C28 8.89543 27.1046 8 26 8H24M24 14H8M8 14V12C8 9.79086 9.79086 8 12 8H20C22.2091 8 24 9.79086 24 12"
      stroke={fill}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  </svg>
);

export const Combo = ({ width = 32, height = 32, fill = "#E4E4E7", className }: SVGIconProps) => (
  <svg width={width} height={height} viewBox="0 0 32 32" fill="none" className={className}>
    <path
      d="M21.7097 28H23.6405C24.6175 28 25.5122 27.2614 25.7448 26.3295L30 7.60227H24.1843L24.7584 3H22.467L21.8929 7.60227H16.1122L16.1294 10.2614C18.0517 10.7955 19.7923 11.7614 20.7756 12.8295C22.2493 14.4432 23.1924 16.1136 22.8522 18.8409L21.7097 28ZM2.00835 26.8636L2.1501 25.7273H19.632L19.4903 26.8636C19.4137 27.4773 18.8251 28 18.1505 28H3.02974C2.39001 28 1.93181 27.4773 2.00835 26.8636ZM20.4825 18.9091C21.6165 9.81818 4.13461 9.81818 3.00061 18.9091H20.4825ZM2.7171 21.1818H20.1641L19.8806 23.4545H2.4336L2.7171 21.1818Z"
      fill={fill}
    />
  </svg>
);

export const HotTea = ({ width = 32, height = 32, fill = "#E4E4E7", className }: SVGIconProps) => (
  <svg width={width} height={height} viewBox="0 0 32 32" fill="none" className={className}>
    <path
      d="M6 20C6 23.3137 8.68629 26 12 26H20C23.3137 26 26 23.3137 26 20V12H6V20Z"
      stroke={fill}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
    <path
      d="M26 14H28C29.1046 14 30 14.8954 30 16V18C30 19.1046 29.1046 20 28 20H26"
      stroke={fill}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
    <path
      d="M12 6V8M16 6V8M20 6V8"
      stroke={fill}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const EggyolkSignature = ({ width = 32, height = 32, fill = "#E4E4E7", className }: SVGIconProps) => (
  <svg width={width} height={height} viewBox="0 0 32 32" fill="none" className={className}>
    <circle
      cx="16"
      cy="16"
      r="10"
      stroke={fill}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
    <circle
      cx="16"
      cy="16"
      r="4"
      fill={fill}
    />
  </svg>
);

export const ColdBrew = ({ width = 32, height = 32, fill = "#E4E4E7", className }: SVGIconProps) => (
  <svg width={width} height={height} viewBox="0 0 32 32" fill="none" className={className}>
    <path
      d="M8 8V24C8 25.1046 8.89543 26 10 26H22C23.1046 26 24 25.1046 24 24V8"
      stroke={fill}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
    <path
      d="M6 8H26"
      stroke={fill}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M12 12V20M16 12V20M20 12V20"
      stroke={fill}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const CoffeeVietNam = ({ width = 32, height = 32, fill = "#E4E4E7", className }: SVGIconProps) => (
  <svg width={width} height={height} viewBox="0 0 32 32" fill="none" className={className}>
    <path
      d="M10 10V16C10 18.2091 11.7909 20 14 20H18C20.2091 20 22 18.2091 22 16V10"
      stroke={fill}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
    <path
      d="M8 10H24"
      stroke={fill}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M10 20V24C10 25.1046 10.8954 26 12 26H20C21.1046 26 22 25.1046 22 24V20"
      stroke={fill}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  </svg>
);

export const SummerDrink = ({ width = 32, height = 32, fill = "#E4E4E7", className }: SVGIconProps) => (
  <svg width={width} height={height} viewBox="0 0 32 32" fill="none" className={className}>
    <path
      d="M8 12V26C8 27.1046 8.89543 28 10 28H22C23.1046 28 24 27.1046 24 26V12"
      stroke={fill}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
    <path
      d="M6 12H26"
      stroke={fill}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M12 4V8M16 4V8M20 4V8"
      stroke={fill}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="13" cy="18" r="1" fill={fill} />
    <circle cx="19" cy="16" r="1" fill={fill} />
    <circle cx="16" cy="22" r="1" fill={fill} />
  </svg>
);

export const CoffeeMachine = ({ width = 32, height = 32, fill = "#E4E4E7", className }: SVGIconProps) => (
  <svg width={width} height={height} viewBox="0 0 32 32" fill="none" className={className}>
    <rect
      x="8"
      y="8"
      width="16"
      height="20"
      rx="2"
      stroke={fill}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
    <path
      d="M12 12H20"
      stroke={fill}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="16" cy="18" r="2" fill={fill} />
  </svg>
);

export const CraftCoffee = ({ width = 32, height = 32, fill = "#E4E4E7", className }: SVGIconProps) => (
  <svg width={width} height={height} viewBox="0 0 32 32" fill="none" className={className}>
    <path
      d="M8 14L10 26C10.2 27.2 11.2 28 12.4 28H19.6C20.8 28 21.8 27.2 22 26L24 14"
      stroke={fill}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
    <path
      d="M6 14H26"
      stroke={fill}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M10 10V8C10 6.89543 10.8954 6 12 6H20C21.1046 6 22 6.89543 22 8V10"
      stroke={fill}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  </svg>
);

export const Merchandise = ({ width = 32, height = 32, fill = "#E4E4E7", className }: SVGIconProps) => (
  <svg width={width} height={height} viewBox="0 0 32 32" fill="none" className={className}>
    <path
      d="M6 10V26C6 27.1046 6.89543 28 8 28H24C25.1046 28 26 27.1046 26 26V10"
      stroke={fill}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
    <path
      d="M4 10H28"
      stroke={fill}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M10 10V8C10 6.89543 10.8954 6 12 6H20C21.1046 6 22 6.89543 22 8V10"
      stroke={fill}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  </svg>
);

export const NewCombo = ({ width = 32, height = 32, fill = "#E4E4E7", className }: SVGIconProps) => (
  <svg width={width} height={height} viewBox="0 0 32 32" fill="none" className={className}>
    <rect
      x="6"
      y="10"
      width="8"
      height="12"
      rx="1"
      stroke={fill}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
    <rect
      x="18"
      y="10"
      width="8"
      height="12"
      rx="1"
      stroke={fill}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
    <path
      d="M10 6V8M22 6V8"
      stroke={fill}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const Egg = ({ width = 32, height = 32, fill = "#E4E4E7", className }: SVGIconProps) => (
  <svg width={width} height={height} viewBox="0 0 32 32" fill="none" className={className}>
    <path
      d="M16 4C21.5228 4 26 8.47715 26 14V18C26 23.5228 21.5228 28 16 28C10.4772 28 6 23.5228 6 18V14C6 8.47715 10.4772 4 16 4Z"
      stroke={fill}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  </svg>
);

// Default icon mapping
export const CategoryIcons = {
  ["Tea and Coffee"]: Coffee,
  ["Trà & Cascara"]: Combo,
  ["Trà ấm & Đồ không chứa cà phê"]: HotTea,
  ["Đồ uống đặc trưng"]: EggyolkSignature,
  ["Must-try Brews"]: ColdBrew,
  ["Cà phê Việt Nam"]: CoffeeVietNam,
  ["Đồ uống mùa hè"]: SummerDrink,
  ["Cà phê pha máy"]: CoffeeMachine,
  ["Cà phê pha thủ công"]: CraftCoffee,
  ["Merchandise"]: Merchandise,
  ["Combo"]: NewCombo,
  ["Egg"]: Egg,
} as const;

export const getCategoryIcon = (categoryName: string) => {
  return CategoryIcons[categoryName as keyof typeof CategoryIcons] || Coffee;
};
