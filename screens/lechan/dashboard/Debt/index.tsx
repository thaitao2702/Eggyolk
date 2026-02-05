import DebtList from "./debt-list";

import { createNativeStackNavigator } from "@react-navigation/native-stack";
import DebtDetail from "./debt-detail";
import SettleDetail from "./settle-detail";

const Stack = createNativeStackNavigator();

const PlanStack = () => {
  return (
    <Stack.Navigator
      initialRouteName="debt"
      screenOptions={{ headerShown: false }}
    >
      <Stack.Screen
        name="debt-list"
        component={DebtList}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="debt-detail"
        component={DebtDetail}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="settle-detail"
        component={SettleDetail}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
};
export default PlanStack;
