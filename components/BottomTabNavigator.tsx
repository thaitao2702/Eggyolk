import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  useWindowDimensions,
} from "react-native";
import { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { Button } from "react-native-paper";
import TabBarIcon, { IconName } from "./navigation/TabBarIcon";
import Ripple from "./Ripple";
import {
  NavigationState,
  useNavigationContainerRef,
  useNavigationState,
} from "@react-navigation/native";
import { useNavigationRef } from "@/providers/NavigationRefProdiver";
import { useEffect } from "react";

export default function BottomTabNavigator({
  state,
  descriptors,
  navigation,
}: BottomTabBarProps) {
  const { width, height } = useWindowDimensions();
  const routes = useNavigationState((state) => state.routes);
  const isNestedRoute = routes[1]?.params;
  //console.log("routes[1]?.params;", routes[1]?.params);


  //if (isNestedRoute) return null;

  return (
    <View
      className="w-full h-[62px] items-center "
      style={[
        {
          flexDirection: "row",
          justifyContent: "space-evenly",
          backgroundColor: "white",
          width: "100%",
        },
        styles.shadow,
      ]}
    >
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const label =
          options.tabBarLabel !== undefined
            ? options.tabBarLabel
            : options.title !== undefined
            ? options.title
            : route.name;

        const isFocused = state.index === index;

        const onPress = () => {
          const event = navigation.emit({
            type: "tabPress",
            target: route.key,
            canPreventDefault: true,
          });

          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name, route.params);
          }
        };

        const onLongPress = () => {
          navigation.emit({
            type: "tabLongPress",
            target: route.key,
          });
        };

        return (
          <Ripple
            key={route.name}
            onTap={onPress}
            //onLongPress={onLongPress}
            style={{
              display: "flex",
              flex: 1,
              height: 62,
              borderRadius: 0,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: "transparent",
              width: width / 5,
            }}
            animatedCtnStyle={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
            rippleColor="#ffece7"
          >
            <TabBarIcon name={route.name as IconName} focused={isFocused} />
          </Ripple>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  shadow: {
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.32,
    shadowRadius: 5.46,

    elevation: 9,
  },
});
