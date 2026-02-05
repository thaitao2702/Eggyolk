import { GenderType } from "@/interface";

type GenderOption = {
  name: string;
};

export const GenderOptions: Record<GenderType, GenderOption> = {
  [GenderType.Male]: {
    name: "Nam",
  },
  [GenderType.Female]: {
    name: "Nữ",
  },
  [GenderType.Other]: {
    name: "Không tiết lộ",
  },
};
