import { PaymentType } from "@/interface";
import Icons from "./Icons";
import { Cash, Momo } from "@/components/SVGIcons";
import React from "react";

type PaymentOption = {
  name: string;
  icon: React.FunctionComponent;
};

export const PaymentOptions: Record<PaymentType, PaymentOption> = {
  [PaymentType.Cash]: {
    name: "Tiền mặt",
    icon: Cash,
  },
  [PaymentType.Momo]: {
    name: "Momo",
    icon: Momo,
  },
};
