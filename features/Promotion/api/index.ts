import {
  AddressType,
  PaginationProps,
  PlaceOrderType,
  RequestParamsType,
} from "@/interface";
import axiosInstance from "@/lib/api";
import { MemberShipRankInfoType, PromotionStatus } from "../types";

export type RemoveAddressParamsType = {
  addressID: string;
};

type AddAddressDataType = {
  name: string;
  phone: string;
  addressType: AddressType;
  addressInfo: AddressInfoType;
  note: string;
  isDefaut?: boolean;
};

type AddressInfoType = {
  provinceName: string;
  districtName: string;
  wardName: string;
  addressDetail: string;
};

type AddAddressRequestType = RequestParamsType<AddAddressDataType>;

export const removeAddress = async (
  params: RequestParamsType<RemoveAddressParamsType>
) => {
  const response = await axiosInstance.post("user/addresses/remove", params);
  return response.data;
};

export const postEditAddress = async (data: AddAddressRequestType) => {
  const response = await axiosInstance.post("user/addresses/edit", data);
  return response.data;
};

export type FetchPromotionListProps = PaginationProps & {
  status: PromotionStatus;
};

export const fetchPromotionList = async (params: FetchPromotionListProps) => {
  const response = await axiosInstance.post(
    "promotions/list",
    {
      params,
    },
    {
      headers: { "Cache-Control": "no-store" },
    }
  );
  return response.data;
};

export type FetchPromotionListByProductsProps = PaginationProps &
  PlaceOrderType;

export const fetchPromotionListByProducts = async (
  params: FetchPromotionListByProductsProps
) => {
  const response = await axiosInstance.post(
    "promotions/order",
    {
      params,
    },
    {
      headers: { "Cache-Control": "no-store" },
    }
  );
  return response.data;
};

export type FetchPointCampaignListProps = PaginationProps;

export const fetchPointCampaignList = async (
  params: FetchPointCampaignListProps
) => {
  const response = await axiosInstance.post(
    "point_campaigns/list",
    {
      params,
    },
    {
      headers: { "Cache-Control": "no-store" },
    }
  );
  return response.data;
};

export type FetchPointHisotyListProps = PaginationProps;

export const fetchPointHistoryList = async (
  params: FetchPointHisotyListProps
) => {
  const response = await axiosInstance.post(
    "point_campaigns/history",
    {
      params,
    },
    {
      headers: { "Cache-Control": "no-store" },
    }
  );
  return response.data;
};

export type TradePointForVoucherProps = { useVoucher: number };

export const tradePointForVoucher = async (
  params: TradePointForVoucherProps
) => {
  const response = await axiosInstance.post(
    "point_campaigns/use",
    {
      params,
    },
    {
      headers: { "Cache-Control": "no-store" },
    }
  );
  return response.data;
};

export type ApplyCodeParams = {
  voucherCode: string;
  orderValue: PlaceOrderType;
};

export const applyCode = async (params: ApplyCodeParams) => {
  const response = await axiosInstance.post(
    "loyalty/apply_code",
    {
      params,
    },
    {
      headers: { "Cache-Control": "no-store" },
    }
  );
  return response.data;
};

export const getMembershipRankInfo = async () => {
  const response = await axiosInstance.post("rank/list");
  return response.data;
};

const memberShipRank: MemberShipRankInfoType[] = [
  {
    name: "Bronze",
    minPoint: 0,
    benefits: ["Free delivery", "Discount 5%"],
  },
  {
    name: "Silver",
    minPoint: 500,
    benefits: ["Free delivery", "Discount 10%"],
  },
  {
    name: "Gold",
    minPoint: 1000,
    benefits: ["Free delivery", "Discount 15%"],
  },
  {
    name: "Diamond",
    minPoint: 1500,
    benefits: ["Free delivery", "Discount 15%"],
  },
];

export const getMembershipRankInfo1 = async () => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({ result: { data: memberShipRank, status: "SUCCESS" } });
    }, 500);
  });
};
