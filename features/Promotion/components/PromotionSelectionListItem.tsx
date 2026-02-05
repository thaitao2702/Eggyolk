import { getRemainingDays, parseExpiredTime } from "@/utils";
import { PromotionItemType } from "../types";
import { Text, TouchableOpacity, View } from "react-native";
import { Add, Check, Voucher } from "@/components/SVGIcons";

type PromotionSelectionListItemProps = {
  data: PromotionItemType;
  onPress?: (promotion: PromotionItemType) => void;
  selectedPromotion?: PromotionItemType;
  onSelectPromotion?: (promotion: PromotionItemType) => void;
  onDeselectPromotion?: (promotion: PromotionItemType) => void;
};

const PromotionSelectionListItem = ({
  data,
  onPress,
  selectedPromotion,
  onSelectPromotion,
  onDeselectPromotion,
}: PromotionSelectionListItemProps) => {
  const { expiredDate, isApplicable, ruleCondition, id, title, isApplied } =
    data;

  const isActive = isApplied === true ? true : isApplicable;

  const remainingDays = expiredDate
    ? getRemainingDays(parseExpiredTime(expiredDate))
    : null;
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={() => {
        onPress && onPress(data);
      }}
      key={id}
      className="flex-row py-4 border-b border-[#F4F4F5] "
    >
      <View
        className="w-10 h-10 rounded-lg items-center justify-center"
        style={{
          backgroundColor: isActive ? "FFF6F4" : "#FAFAFA",
        }}
      >
        <Voucher fill={isActive ? "#F75F34" : "#A0A0AB"} />
      </View>
      <View className="flex-1 ml-4">
        <Text
          className="font-semibold"
          style={{ color: isActive ? "#18181B" : "#A0A0AB" }}
        >
          {title}
        </Text>
        {ruleCondition &&
          ruleCondition.length > 0 &&
          ruleCondition.map((rule, index) => (
            <Text
              className="text-[#70707B] text-xs"
              style={{ lineHeight: 18 }}
              key={index}
            >
              {rule}
            </Text>
          ))}
        {remainingDays && (
          <Text className="text-[#FBAC00] text-xs" style={{ lineHeight: 18 }}>
            Hết hạn sau: {remainingDays} ngày
          </Text>
        )}
      </View>
      {selectedPromotion?.id === id ? (
        <TouchableOpacity activeOpacity={0.8}>
          <TouchableOpacity
            onPress={() => {
              onDeselectPromotion && onDeselectPromotion(data);
            }}
            disabled={!isActive}
          >
            <Check width={22} height={22} />
          </TouchableOpacity>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity
          onPress={() => onSelectPromotion && onSelectPromotion(data)}
          disabled={!isActive}
          activeOpacity={0.8}
        >
          <Add stroke={isActive ? "#F75F34" : "#D1D1D6"} />
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
};

export default PromotionSelectionListItem;
