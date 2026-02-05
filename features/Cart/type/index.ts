import { APIResponse, ProductItemType, Result } from "@/interface";

export interface Reward {
  id: number;
  title: string;
  expiredDate: string;
  detail: any[];
  rule: any[];
  image: string;
  ruleCondition: string[];
  pointRedeem: number;
  rewardType: string;
  rewardProduct?: ProductItemType[];
}

export type CalculatePriceResponseData =
   {
      totalPrice?: number;
      discount?: number;
      bonusPoint?: number;
      rewardList?: Reward[];
      isApplicable?: boolean;
    }

export type ApiCalculatePriceResponse = APIResponse<
  Result<CalculatePriceResponseData>
>;
