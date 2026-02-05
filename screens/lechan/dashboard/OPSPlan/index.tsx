import CustomBottomTab from "@/components/lechan/BottomTabs/CustomBottomTabs";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import Plan from "./plan";
import PlanDetail from "./plan-detail";

import { createNativeStackNavigator } from "@react-navigation/native-stack";
import PlanReport from "./plan-report";

const Stack = createNativeStackNavigator();

const OPSPlanStack = () => {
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
      <Stack.Screen
        name="plan-report"
        component={PlanReport}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
};
export default OPSPlanStack;
