import PageTitleWithBackBtn from "@/components/PageTitleWithBackBtn";
import {
  BarCode,
  ChevronRight,
  EggYolkTextLogo,
  Star,
} from "@/components/SVGIcons";
import BackButton from "@/components/buttons/BackButton";
import { MemberShipRankType, UserInfo } from "@/interface";
import { formatNumber } from "@/utils";
import { router } from "expo-router";
import {
  View,
  Text,
  StatusBar,
  Image,
  TouchableOpacity,
  useWindowDimensions,
  StyleSheet
} from "react-native";
import { ScrollView } from "react-native-gesture-handler";
import { SafeAreaView } from "react-native-safe-area-context";
import { MemberShipRankInfoType } from "../types";

type MemberShipRankCardProp = {
  onPress?: () => void;
  data: MemberShipRankInfoType;
};
const MemberShipImage = {
  Diamond: require("@/assets/membership/diamond.png"),
  Silver: require("@/assets/membership/silver.png"),
  Gold: require("@/assets/membership/gold.png"),
  Bronze: require("@/assets/membership/standard.png"),
};

const MemberShipConfig: Record<
  MemberShipRankType,
  { image: any; color: string; title: string }
> = {
  Bronze: {
    image: require("@/assets/membership/standard.png"),
    color: "#F75F34",
    title: "Thành viên mới",
  },
  Silver: {
    image: require("@/assets/membership/silver.png"),
    color: "#70707B",
    title: "Thành viên bạc",
  },
  Gold: {
    image: require("@/assets/membership/gold.png"),
    color: "#FBAC00",
    title: "Thành viên vàng",
  },
  Diamond: {
    image: require("@/assets/membership/standard.png"),
    color: "#007FB5",
    title: "Thành viên kim cương",
  },
};

const MemberShipRankCard = ({ onPress, data }: MemberShipRankCardProp) => {
  const { width } = useWindowDimensions();
  const { name, minPoint, benefits } = data || {};
  const { image, color, title } = MemberShipConfig[name || "Bronze"];
  const ctnWidth = width - 80;
  return (
    <View
      className="p-4 box-borders rounded-3xl bg-white mr-4"
      style={[{ width: ctnWidth }, styles.shadow]}
    >
      <View className="w-full relative">
        <Image
          source={image}
          resizeMode="cover"
          className="absolute top-0 left-0 right-0 bottom-0 w-full h-full"
        />
        <TouchableOpacity
          className="w-full py-4 px-3.5  rounded-xl flex justify-center"
          style={{ aspectRatio: 327 / 176 }}
          activeOpacity={1}
          onPress={
            () => onPress && onPress()
            //navigation.navigate("(promotion)", { screen: "promotion-list" })
          }
        >
          <EggYolkTextLogo fill={color} width={140} height={36} />
          <Text className="text-base mt-2" style={{ color }}>
            {name} member
          </Text>
        </TouchableOpacity>
      </View>
      <View>
        <Text className="text-2xl text-[#3F3F46] mt-4 font-semibold">
          {title}
        </Text>
        <Text className="font-semibold text-[#F75F34] mt-2">
          Từ {minPoint} Egg Point
        </Text>
      </View>
      <View className="mt-6">
        <Text className="text-base font-semibold mb-2">Quyền lợi</Text>
        {benefits?.map((benefit, index) => (
          <View className="flex-row mb-2" key={benefit}>
            <View className="h-5 w-5 items-center justify-center">
              <View className="w-1 h-1 rounded-full bg-[#70707B]"></View>
            </View>
            <Text className="text-[#70707B]">{benefit}</Text>
          </View>
        ))}
      </View>
    </View>
  );
};

export default MemberShipRankCard;


const styles = StyleSheet.create({
  shadow: {
    shadowColor: "#cdcdcd",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.01,
    shadowRadius: 10,

    elevation: 10,
  },
});

