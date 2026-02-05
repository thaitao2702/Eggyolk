import {
  View,
  Image,
  useWindowDimensions,
  ActivityIndicator,
  StyleSheet,
} from "react-native";

const SplashScreen = () => {
  const windowWidth = useWindowDimensions().width;
  const ratio = windowWidth / 750;

  return (
    <View style={styles.container}>
      <Image
        source={require("../assets/images/Splashscreen.jpg")}
        style={{
          width: windowWidth,
          height: 1624 * ratio,
        }}
      />
      <View className="absolute top-0 left-0 w-full h-full items-center justify-center">
        <View>
          <ActivityIndicator size={"large"} color={"white"} />
        </View>
      </View>
    </View>
  );
};

export default SplashScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
});
