import { Dimensions } from "react-native";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

console.log('Screen dimensions:', {
  width: SCREEN_WIDTH,
  height: SCREEN_HEIGHT
}); 

export { SCREEN_WIDTH, SCREEN_HEIGHT };