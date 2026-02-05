import { useAppSelector } from "@/hooks/useStore";
import { AlertDataType, AlertType } from "@/interface";
import { removeAlert as removeAlertAction } from "@/store/reducers/appReducer";
import AntDesign from "@expo/vector-icons/AntDesign";
import { useEffect, useRef, useState } from "react";
import {
  View,
  useWindowDimensions,
  Modal,
  Text,
  TouchableOpacity,
} from "react-native";
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from "react-native-gesture-handler";
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  FadeOutRight,
  FadeOutUp,
  LinearTransition,
} from "react-native-reanimated";
import { useDispatch } from "react-redux";

const NotificationsProvider = ({}) => {
  const activeAlerts = useAppSelector((state) => state.app.activeAlerts);

  return (
    <View className="absolute top-8 w-full px-9 z-20">
      <GestureHandlerRootView>
        {activeAlerts &&
          activeAlerts.length > 0 &&
          activeAlerts.map((alert) => <Alert key={alert.id} {...alert} />)}
      </GestureHandlerRootView>
    </View>
  );
};

const getAlertData = (type: AlertType) => {
  switch (type) {
    case AlertType.success:
      return {
        title: "Thành công",
        icon: "checkcircle",
        bgColor: "#22C55E",
        iconColor: "white",
      };
    case AlertType.danger:
      return {
        title: "Thất bại",
        icon: "closecircle",
        bgColor: "#ff4133",
        iconColor: "white",
      };
    case AlertType.warning:
      return {
        title: "Cảnh báo",
        icon: "exclamationcircle",
        bgColor: "#f7c139",
        iconColor: "white",
      };
    default:
      return {
        message: "Thành công",
      };
  }
};

const Alert = ({ type, message, id, countdown = 8 }: AlertDataType) => {
  const { width } = useWindowDimensions();
  const dispatch = useDispatch();
  const { title, icon, bgColor, iconColor } = getAlertData(type);

  const fadeAnim = useSharedValue(0);
  const transformYAnim = useSharedValue(50);

  const fadeIn = () => {
    fadeAnim.value = withTiming(1, { duration: 300 });
  };

  const transformY = () => {
    transformYAnim.value = withTiming(0, { duration: 300 });
  };

  const removeAlert = (id: string) => {
    dispatch(removeAlertAction(id));
  };

  useEffect(() => {
    fadeIn();
    transformY();
  }, []);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      opacity: fadeAnim.value,
      transform: [{ translateY: transformYAnim.value }],
    };
  });
  const translateX = useSharedValue(0);
  const pan = Gesture.Pan()
    .onUpdate((e) => {
      translateX.value = e.translationX;
    })
    .onEnd((e) => {
      if (e.translationX < -width / 2)
        translateX.value = withTiming(-width, { duration: 200 }, () => {
          runOnJS(removeAlert)(id);
        });
      else if (e.translationX > width / 2) {
        translateX.value = withTiming(width, { duration: 200 }, () => {
          runOnJS(removeAlert)(id);
        });
      } else {
        translateX.value = withTiming(0, { duration: 200 });
      }
    });

  const swipeAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: translateX.value }],
    };
  });

  return (
    <GestureDetector gesture={pan}>
      <Animated.View exiting={FadeOutRight}>
        <Animated.View
          className="mt-2 flex-row p-3 w-full rounded-2xl z-20 justify-between items-center"
          style={[
            {
              backgroundColor: bgColor,
              borderColor: iconColor,
            },
            animatedStyle,
            swipeAnimatedStyle,
          ]}
        >
          <AntDesign name={icon as any} size={20} color={iconColor} />
          <View className="px-3 flex-1">
            <Text className="text-white " style={{ flexShrink: 1 }}>
              {message}
            </Text>
          </View>
        </Animated.View>
      </Animated.View>
    </GestureDetector>
  );
};

export default NotificationsProvider;
