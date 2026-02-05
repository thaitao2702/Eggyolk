import { current } from "@reduxjs/toolkit";
import React, { useEffect, useState } from "react";
import {
  View,
  Image,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Text,
} from "react-native";
import { get } from "react-native/Libraries/TurboModule/TurboModuleRegistry";
import AutoHeightImage from "./AutoHeightImage";
import ImageZoomModal from "./ImageZoomModal";

type ImagePreviewProps = {
  images: any[];
  onChange?: (image: string) => void;
  onDelete?: (image: any) => void;
  isDeleteAble?: boolean;
  getImage?: (data: any) => string;
  isImageDeleteAble?: (data: any) => boolean;
};

const ImagePreview = ({
  images,
  onChange,
  onDelete,
  isDeleteAble,
  getImage,
  isImageDeleteAble,
}: ImagePreviewProps) => {
  const [currentImage, setCurrentImage] = useState<string>(
    getImage ? (images?.length > 0 ? getImage(images[0]) : images[0]) : null
  );
  const [isZoomModalVisible, setIsZoomModalVisible] = useState(false);

  console.log("images", images);

  const handleImageClick = (image: string) => {
    console.log("handleImageClick", image);
    setCurrentImage(image);
    if (onChange) {
      onChange(image);
    }
  };

  const handleImageDelete = (image: string) => {
    if (onDelete) {
      onDelete(image);
    }
  };

  const handleBigImagePress = () => {
    setIsZoomModalVisible(true);
  };

  const handleZoomModalClose = () => {
    setIsZoomModalVisible(false);
  };

  useEffect(() => {
    if (images.length > 0) {
      const isCurrentImageExist =
        images.findIndex((image) => {
          const imageUrl = getImage ? getImage(image) : image;
          return (
            imageUrl === (getImage ? getImage(currentImage) : currentImage)
          );
        }) > -1;
      if (!isCurrentImageExist) setCurrentImage(images[0]);
    }
  }, [images]);

  return (
    <View style={{ minHeight: 310, maxHeight: 350 }}>
      <View className="items-center">
        <TouchableOpacity onPress={handleBigImagePress} activeOpacity={0.8}>
          {currentImage && (
            <AutoHeightImage
              uri={getImage ? getImage(currentImage) : currentImage}
              height={200}
              style={styles.bigImage}
            />
          )}
        </TouchableOpacity>
      </View>
      <ScrollView
        horizontal
        style={styles.thumbnailContainer}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.thumbnailContentContainer}
      >
        {images.map((image, index) => {
          const imageUrl = getImage ? getImage(image) : image;
          if (typeof imageUrl === "object") return null;
          return (
            <View key={index} style={styles.thumbnailWrapper}>
              <TouchableOpacity onPress={() => handleImageClick(image)}>
                <AutoHeightImage
                  uri={imageUrl}
                  width={50}
                  style={{
                    ...styles.thumbnail,
                    ...((getImage ? getImage(currentImage) : currentImage) ===
                      imageUrl && styles.selectedThumbnail),
                  }}
                />
              </TouchableOpacity>
              {isDeleteAble &&
                (isImageDeleteAble ? isImageDeleteAble(image) : true) && (
                  <TouchableOpacity
                    onPress={() => handleImageDelete(image)}
                    style={styles.deleteButton}
                  >
                    <Text style={styles.deleteButtonText}>X</Text>
                  </TouchableOpacity>
                )}
            </View>
          );
        })}
      </ScrollView>

      <ImageZoomModal
        visible={isZoomModalVisible}
        imageUri={getImage ? getImage(currentImage) : currentImage}
        onClose={handleZoomModalClose}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  bigImage: {
    borderRadius: 12,
  },
  thumbnailContainer: {
    flexDirection: "row",
    marginTop: 10,
  },
  thumbnailContentContainer: {
    justifyContent: "center",
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  thumbnailWrapper: {
    alignItems: "center",
    marginHorizontal: 5,
    justifyContent: "center",
    position: "relative",
  },
  thumbnail: {
    borderWidth: 2,
    borderRadius: 10,
    borderBottomLeftRadius: 12,
    borderColor: "transparent",
  },
  selectedThumbnail: {
    borderColor: "white",
    transform: [{ scale: 1.1 }],
  },
  deleteButton: {
    position: "absolute",
    top: -10,
    right: -10,
    backgroundColor: "crimson",
    borderRadius: 10,
    width: 20,
    height: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  deleteButtonText: {
    color: "white",
    fontSize: 12,
  },
});

export default ImagePreview;
