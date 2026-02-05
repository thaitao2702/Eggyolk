import Plan from "./plan";

import { createNativeStackNavigator } from "@react-navigation/native-stack";
import PlanDetail from "./plan-detail";

const Stack = createNativeStackNavigator();

const DebtStack = () => {
  return (
    <Stack.Navigator
      initialRouteName="plan"
      screenOptions={{ headerShown: false }}
    >
      <Stack.Screen
        name="plan"
        component={Plan}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="plan-detail"
        component={PlanDetail}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
};
export default DebtStack;
