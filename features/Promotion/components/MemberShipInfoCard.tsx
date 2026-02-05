import PageTitleWithBackBtn from "@/components/PageTitleWithBackBtn";
import {
  BarCode,
  ChevronRight,
  EggYolkTextLogo,
  Star,
} from "@/components/SVGIcons";
import BackButton from "@/components/buttons/BackButton";
import { UserInfo } from "@/interface";
import { formatNumber } from "@/utils";
import { router } from "expo-router";
import { View, Text, StatusBar, Image, TouchableOpacity } from "react-native";
import { ScrollView } from "react-native-gesture-handler";
import { SafeAreaView } from "react-native-safe-area-context";

type MemberShipInfoCardProps = {
  onPress?: () => void;
  userData?: UserInfo;
};
const MemberShipImage = {
  Diamond: require("@/assets/membership/diamond.png"),
  Silver: require("@/assets/membership/silver.png"),
  Gold: require("@/assets/membership/gold.png"),
  Bronze: require("@/assets/membership/standard.png"),
};

const MemberShipInfoCard = ({ onPress, userData }: MemberShipInfoCardProps) => {
  const { membershipPoints, membershipRank } = userData || {};
  const imageSource = MemberShipImage[membershipRank || "Bronze"];
  console.log("userData", userData);
  return (
    <View className="w-full relative">
      <Image
        source={imageSource}
        resizeMode="stretch"
        className="absolute top-0 left-0 right-0 bottom-0 w-full h-full"
      />
      <TouchableOpacity
        className="w-full py-4 px-3.5  rounded-xl flex justify-between"
        style={{ aspectRatio: 327 / 176 }}
        activeOpacity={1}
        onPress={
          () => onPress && onPress()
          //navigation.navigate("(promotion)", { screen: "promotion-list" })
        }
      >
        <View className="flex-row justify-between items-center">
          <EggYolkTextLogo />
          <View className="h-[28px] flex-row justify-center items-center rounded-full bg-white px-2">
            <Star />
            <Text className="font-semibold ml-1">
              {formatNumber(membershipPoints || 0)}
            </Text>
          </View>
        </View>
        <View className="mt-2">
          <Text className="text-[#18181B] font-semibold">{userData?.name}</Text>
        </View>
        <View>
          <Text className="text-[#F75F34]">{membershipRank} Member</Text>
        </View>
        <View className="py-2 justify-center items-center rounded-lg bg-white mt-3 flex-1">
          <View>
            <BarCode />
          </View>
          <View>
            <Text className="text-xs">123456789</Text>
          </View>
        </View>
      </TouchableOpacity>
    </View>
  );
};

export default MemberShipInfoCard;
