import {
  AnimatedSVGIconProps,
  HomeAddress,
  Office,
  PinPoint,
} from "@/components/SVGIcons";
import { AddressType } from "@/interface";

type AddressOption = {
  name: string;
  icon: React.FunctionComponent<AnimatedSVGIconProps>;
};

export const AddressOptions: Record<AddressType, AddressOption> = {
  [AddressType.Home]: {
    name: "Nhà",
    icon: HomeAddress,
  },
  [AddressType.Work]: {
    name: "Văn phòng",
    icon: Office,
  },
  [AddressType.Other]: {
    name: "Khác",
    icon: PinPoint,
  },
};
