import { Text, TouchableOpacity, View } from "react-native";
import { CalculatePriceResponseData, Reward } from "./type";
import { ChevronRight, Voucher } from "@/components/SVGIcons";

type VoucherSelectProps = {
  calculatedData?: Exclude<CalculatePriceResponseData, "NOT_APPLICABLE">;
  selectedVoucher: Reward;
  onPress?: () => void;
};

const VoucherSelect = ({
  calculatedData,
  selectedVoucher,
  onPress,
}: VoucherSelectProps) => {
  const appliedVoucher =
    selectedVoucher ||
    (calculatedData &&
      calculatedData?.rewardList &&
      calculatedData?.rewardList.length > 0 &&
      calculatedData?.rewardList[0]);
  const rewardType = appliedVoucher && appliedVoucher.rewardType;
  const isApplicable = selectedVoucher && calculatedData?.isApplicable;

  return (
    <>
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={onPress}
        className="flex-row items-center justify-between h-[64px]"
      >
        <View className="w-8 h-8 items-center justify-center">
          <Voucher />
        </View>
        <View className="flex-row flex-1 ml-4">
          {appliedVoucher ? (
            <Text className="font-semibold text-sm">Đã áp dụng ưu đãi</Text>
          ) : (
            <Text className="text-sm">Danh sách ưu đãi</Text>
          )}
          {rewardType && (
            <View
              className="bg-[#FFF6F4] h-[22px] px-2 flex items-center justify-center rounded-full ml-2"
              style={{
                backgroundColor: isApplicable ? "#FFF6F4" : "transparent",
              }}
            >
              <Text
                className="font-semibold text-xs"
                style={{
                  color: isApplicable ? "#F75F34" : "#A0A0AB",
                  textDecorationLine: isApplicable ? "none" : "line-through",
                }}
              >
                {rewardType}
              </Text>
            </View>
          )}
        </View>
        <ChevronRight />
      </TouchableOpacity>
      {selectedVoucher && !isApplicable && (
        <View className="border border-[#EF4444] rounded-lg bg-[#FEF2F2] p-2">
          <Text className="text-[#EF4444] text-sm">
            Đơn hàng chưa thỏa đủ điều kiện để sử dụng mã giảm giá
          </Text>
        </View>
      )}
    </>
  );
};

export default VoucherSelect;
