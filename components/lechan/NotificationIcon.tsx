import { TouchableOpacity, View, Text } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useNotification } from "@/providers/NotificationContext";
import { Bell } from "./SVGIcons";

const NotificationIcon = () => {
  const navigation = useNavigation();
  const { unreadCount } = useNotification();
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      className="rounded-full justify-center items-center absolute top-0 right-4 h-[56px]  "
      onPress={() => {
        (navigation as any).navigate("notification");
      }}
    >
      {unreadCount ? (
        <View className="absolute top-2 -right-2 bg-red-600 rounded-full w-5 h-5 justify-center items-center z-10">
          <Text className="text-white text-xs">{unreadCount}</Text>
        </View>
      ) : null}
      <Bell />
    </TouchableOpacity>
  );
};

export default NotificationIcon;
