import React, { useEffect, useState } from "react";
import { Image, ImageStyle, StyleProp, View } from "react-native";

type AutoHeightImageProps = {
  uri: string;
  width?: number;
  height?: number;
  style?: StyleProp<ImageStyle>;
};

const AutoHeightImage = ({
  uri,
  width: widthProp,
  height: heightProp,
  style,
}: AutoHeightImageProps) => {
  const [height, setHeight] = useState(heightProp || 0);
  const [width, setWidth] = useState(widthProp || 0);

  useEffect(() => {
    if (!uri) return;
    Image.getSize(
      uri,
      (originalWidth, originalHeight) => {
        const ratio = originalHeight / originalWidth;
        if (heightProp) {
          setWidth(height / ratio);
        }
        if (widthProp) {
          setHeight(width * ratio);
        }
      },
      (error) => {
        console.error("Failed to get image size", error);
      }
    );
  }, [uri]);

  console.log("height", height);
  console.log("width", width);

  return (
    <View>
      {height > 0 && (
        <Image
          source={{ uri }}
          style={[{ width, height, resizeMode: "cover" }, style]}
        />
      )}
    </View>
  );
};

export default AutoHeightImage;
