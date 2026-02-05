

import { createNativeStackNavigator } from "@react-navigation/native-stack";
import TrackingList from "./tracking-list";
import TrackingDetail from "./tracking-detail";

const Stack = createNativeStackNavigator();

const TrackingStack = () => {
  return (
    <Stack.Navigator
      initialRouteName="debt"
      screenOptions={{ headerShown: false }}
    >
      <Stack.Screen
        name="tracking-list"
        component={TrackingList}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="tracking-detail"
        component={TrackingDetail}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
};
export default TrackingStack;
