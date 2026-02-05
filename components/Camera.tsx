import {
  CameraView,
  CameraType,
  useCameraPermissions,
  Camera,
} from "expo-camera";
import { useRef, useState } from "react";
import {
  Button,
  Linking,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Image,
} from "react-native";
import MainButton from "./buttons/MainButton";
import { Check } from "./SVGIcons";
import { ChevronRight } from "./lechan/SVGIcons";
import Icons from "@/constants/Icons";

import { ImageManipulator } from "expo-image-manipulator";
import {
  FlipType,
  SaveFormat,
  useImageManipulator,
} from "expo-image-manipulator";

export type CameraComponentPropsType = {
  onDone: (imageUris: string[]) => void;
};

export default function CameraComponent({ onDone }: CameraComponentPropsType) {
  const isIOS = Platform.OS === "ios";
  const [facing, setFacing] = useState<CameraType>("back");
  const [permission, requestPermission] = useCameraPermissions();
  const [isLoading, setIsLoading] = useState(false);
  const cameraRef = useRef(null);

  const [imageUris, setImageUris] = useState<any>([]);

  if (!permission) {
    // Camera permissions are still loading.
    return <View />;
  }

  if (!permission.granted) {
    // Camera permissions are not granted yet.
    return (
      <View style={styles.container} className="items-center">
        <Text style={styles.message} className="px-4 font-bold">
          Chúng tôi cần quyền truy cập máy ảnh của bạn để chụp ảnh dùng để cập
          nhật thông tin đơn hàng.
        </Text>
        <MainButton
          onPress={() => {
            requestPermission();
          }}
          title="Cấp quyền"
          style={{ width: 200, borderRadius: 10, backgroundColor: "#133E87" }}
          rippleColor="#325591"
        />
      </View>
    );
  }

  function toggleCameraFacing() {
    setFacing((current) => (current === "back" ? "front" : "back"));
  }

  console.log("imageUris", imageUris);

  const resize = async (
    imageUri: string,
    callbackFunc: (uri: string) => void
  ) => {
    // Get image dimensions first
    try {
      const { width, height } = await Image.getSize(imageUri);
      const maxDim = 1024;
      let targetWidth = width;
      let targetHeight = height;
      console.log('targetWidth', targetWidth)
      console.log('targetHeight', targetHeight)

      if (width > height && width > maxDim) {
        targetWidth = maxDim;
        targetHeight = Math.round((height / width) * maxDim);
      } else if (height >= width && height > maxDim) {
        targetHeight = maxDim;
        targetWidth = Math.round((width / height) * maxDim);
      }
      console.log('targetWidth', targetWidth)
      console.log('targetHeight', targetHeight)

      const context = ImageManipulator.manipulate(imageUri);
      const image = await context
        .resize({ width: targetWidth, height: targetHeight })
        .renderAsync();
      const result = await image.saveAsync({
        format: SaveFormat.JPEG,
      });
      callbackFunc(result?.uri);
    } catch (error) {
      console.error("Error resizing image:", error);
    }
  };

  const takePicture = () => {
    setIsLoading(true);
    if (cameraRef.current) {
      const start = Date.now();

      (cameraRef.current as any)
        ?.takePictureAsync({
          skipProcessing: true,
        })
        .then((photoData: any) => {
          resize(photoData.uri, (uri: string) => {
            setImageUris((prev: any) => [...prev, uri]);
            setIsLoading(false);
          });
        });
    }
  };

  return (
    <View style={[styles.container, { paddingBottom: isIOS ? 100 : 70 }]}>
      <CameraView style={styles.camera} facing={facing} ref={cameraRef}>
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[
              {
                borderRadius: 1000,
                width: 48,
                height: 48,
                overflow: "hidden",
                backgroundColor: isLoading ? "#e5e7eb" : "#fff",
              },
            ]}
            onPress={toggleCameraFacing}
          >
            <Image
              source={require("../assets/images/lechan/switch-camera.png")}
              style={{
                width: 48,
                height: 48,
              }}
              tintColor={isLoading ? "gray" : "#133E87"}
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              {
                borderRadius: 1000,
                width: 48,
                height: 48,
                overflow: "hidden",
                opacity: isLoading ? 0.6 : 1,
              },
            ]}
            onPress={takePicture}
            disabled={isLoading}
            activeOpacity={1}
          >
            <Image
              source={require("../assets/images/lechan/camera-trigger.png")}
              style={{
                width: 48,
                height: 48,
              }}
            />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => onDone(imageUris)}
            className="w-[48px] h-[48px] items-center justify-center rounded-full bg-white "
            activeOpacity={0.9}
            style={{ backgroundColor: isLoading ? "#e5e7eb" : "#fff" }}
            disabled={isLoading}
          >
            <Image
              source={Icons.ArrowLeft}
              className="w-6 h-6"
              resizeMode="contain"
              tintColor={isLoading ? "gray" : "#133E87"}
              style={{ transform: [{ rotate: "180deg" }] }}
            />
          </TouchableOpacity>
        </View>
      </CameraView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
  },
  message: {
    textAlign: "center",
    paddingBottom: 10,
  },
  camera: {
    flex: 1,
  },
  buttonContainer: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: "transparent",
    justifyContent: "space-between",
    alignItems: "flex-end",
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  button: {
    flex: 1,
    alignSelf: "flex-end",
    alignItems: "center",
  },
  text: {
    fontSize: 24,
    fontWeight: "bold",
    color: "white",
  },
});
