import {
  AnimatedSVGIconProps,
  Check,
  Check2,
  Cooking,
  Delivery,
  Order,
  SVGIconProps,
  TakeAway,
  Transaction,
} from "@/components/SVGIcons";
import { OrderType, OrderStatusType } from "@/interface";
import React from "react";

type OrderOption = {
  name: string;
  fullName: string;
  icon: React.FunctionComponent<SVGIconProps>;
};

export const OrderOptions: Record<OrderType, OrderOption> = {
  [OrderType.Delivery]: {
    name: "Giao hàng",
    fullName: "Giao hàng tận nơi",
    icon: Delivery,
  },
  [OrderType.TakeAway]: {
    name: "Mang đi",
    fullName: "Đến lấy tại cửa hàng",
    icon: TakeAway,
  },
  [OrderType.Order]: {
    name: "Gọi món",
    fullName: "Gọi món tại bàn",
    icon: Order,
  },
};

type OrderStatusOption = {
  name: string;
  color: string;
  detailTitle: string;
  detailDescription: string;
  icon: React.FunctionComponent<AnimatedSVGIconProps>;
};

export const OrderStatusOptions: Record<OrderStatusType, OrderStatusOption> = {
  [OrderStatusType.All]: {
    name: "Tất cả",
    color: "#F75F34",
    detailTitle: "Tất cả",
    detailDescription: "",
    icon: Check,
  },
  [OrderStatusType.Ordered]: {
    name: "Đã đặt hàng",
    color: "#F75F34",
    detailTitle: "Đã đặt đơn",
    detailDescription:
      "Đơn hàng đã được tiếp nhận, chúng tôi sẽ xử lý đơn hàng trong thời gian sớm nhất",
    icon: Transaction,
  },
  [OrderStatusType.OnProgress]: {
    name: "Đang xử lý",
    color: "#F75F34",
    detailTitle: "Đang xử lý",
    detailDescription:
      "Đơn hàng sẽ được xử lý và giao hàng cho bạn trong thời gian sớm nhất",
    icon: Cooking,
  },
  [OrderStatusType.Success]: {
    name: "Hoàn thành",
    color: "#F75F34",
    detailTitle: "Đã hoàn thành",
    detailDescription:
      "Nếu bạn có thắc mắc hoặc cần hỗ trợ, vui lòng liên hệ với chúng tôi",
    icon: Check2,
  },
  [OrderStatusType.Canceled]: {
    name: "Đã hủy",
    color: "#70707B",
    detailTitle: "Đơn hàng đã bị hủy",
    detailDescription: "Nếu bạn có thắc mắc hoặc cần hỗ trợ, vui lòng liên hệ với chúng tôi",
    icon: Check,
  },
} as const;
