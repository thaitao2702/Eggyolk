import React from "react";

import {
  View,
  Text,
  StyleSheet,
  FlatList,
  useWindowDimensions,
  Image,
  Touchable,
  TouchableOpacity,
} from "react-native";

type OnboardingItemProps = {
  item: {
    image: any;
    title: string;
    description: string;
    backgroundColor: string;
  };
  onDone?: () => void;
};

const OnboardingItem = ({ item, onDone }: OnboardingItemProps) => {
  const { width } = useWindowDimensions();
  return (
    <View
      style={[
        styles.container,
        { width },
        //{ backgroundColor: item.backgroundColor },
      ]}
    >
      {onDone && (
        <TouchableOpacity onPress={onDone} className="absolute top-16 right-5 z-10">
          <Text className="text-white font-semibold">Bỏ qua</Text>
        </TouchableOpacity>
      )}
      <Image
        source={item.image}
        style={[styles.image, { width, resizeMode: "contain" }]}
      />
      <View style={{ flex: 0.3 }}>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.description}>{item.description}</Text>
      </View>
    </View>
  );
};

export default OnboardingItem;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  image: {
    flex: 0.7,
    justifyContent: "center",
  },
  title: {
    fontWeight: "800",
    fontSize: 28,
    marginBottom: 10,
    color: "white",
    textAlign: "center",
  },
  description: {
    fontWeight: "300",
    color: "white",
    textAlign: "center",
    paddingHorizontal: 64,
  },
});
