import { MemberShipRankType } from "@/interface";

export type PromotionItemType = {
  id: number;
  title: string;
  expiredDate: string;
  detail: string[];
  rule: string[];
  image: string;
  ruleCondition: string[];
  isExpired: boolean;
  maxUsage: number;
  isApplied: boolean;
  rewardType: string;
  isApplicable: boolean;
  pointRedeem: number;
};

export type PromotionListType = {
  new: PromotionItemType[];
  expired: PromotionItemType[];
};

export type PointHistoryItemType = {
  completedDate: string;
  id: number;
  point: number;
  title: string;
};

export type PromotionStatus = "new" | "expired";

export type MemberShipRankInfoType = {
  name: MemberShipRankType;
  minPoint: number; 
  benefits: string[];
}
