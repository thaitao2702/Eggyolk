import React from "react";
import {
  Modal,
  View,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  StatusBar,
} from "react-native";
import {
  PinchGestureHandler,
  PanGestureHandler,
  GestureHandlerRootView,
  TapGestureHandler,
  PinchGestureHandlerGestureEvent,
  PanGestureHandlerGestureEvent,
  TapGestureHandlerGestureEvent,
} from "react-native-gesture-handler";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  useAnimatedGestureHandler,
  withSpring,
  runOnJS,
  clamp,
} from "react-native-reanimated";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";

const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

interface ImageZoomModalProps {
  visible: boolean;
  imageUri: string;
  onClose: () => void;
}

const ImageZoomModal: React.FC<ImageZoomModalProps> = ({
  visible,
  imageUri,
  onClose,
}) => {
  const scale = useSharedValue(1);
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const savedScale = useSharedValue(1);
  const savedTranslateX = useSharedValue(0);
  const savedTranslateY = useSharedValue(0);

  const resetTransform = () => {
    scale.value = withSpring(1);
    translateX.value = withSpring(0);
    translateY.value = withSpring(0);
    savedScale.value = 1;
    savedTranslateX.value = 0;
    savedTranslateY.value = 0;
  };

  const onCloseModal = () => {
    resetTransform();
    onClose();
  };

  const pinchHandler = useAnimatedGestureHandler<PinchGestureHandlerGestureEvent>({
    onStart: (_, context: Record<string, unknown>) => {
      context.startScale = savedScale.value;
    },
    onActive: (event, context: Record<string, unknown>) => {
      const newScale = (context.startScale as number) * event.scale;
      scale.value = clamp(newScale, 0.5, 5);
    },
    onEnd: () => {
      savedScale.value = scale.value;
      if (scale.value < 1) {
        scale.value = withSpring(1);
        savedScale.value = 1;
      }
    },
  });

  const panHandler = useAnimatedGestureHandler<PanGestureHandlerGestureEvent>({
    onStart: (_, context: Record<string, unknown>) => {
      context.startX = savedTranslateX.value;
      context.startY = savedTranslateY.value;
    },
    onActive: (event, context: Record<string, unknown>) => {
      if (savedScale.value > 1) {
        const maxTranslateX = ((savedScale.value - 1) * screenWidth) / 2;
        const maxTranslateY = ((savedScale.value - 1) * screenHeight) / 2;
        
        translateX.value = clamp(
          (context.startX as number) + event.translationX,
          -maxTranslateX,
          maxTranslateX
        );
        translateY.value = clamp(
          (context.startY as number) + event.translationY,
          -maxTranslateY,
          maxTranslateY
        );
      }
    },
    onEnd: () => {
      savedTranslateX.value = translateX.value;
      savedTranslateY.value = translateY.value;
    },
  });

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { scale: scale.value },
        { translateX: translateX.value },
        { translateY: translateY.value },
      ],
    };
  });

  const doubleTapHandler = useAnimatedGestureHandler<TapGestureHandlerGestureEvent>({
    onStart: () => {
      if (savedScale.value > 1) {
        runOnJS(resetTransform)();
      } else {
        scale.value = withSpring(2);
        savedScale.value = 2;
      }
    },
  });

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      statusBarTranslucent={true}
      onRequestClose={onCloseModal}
    >
      <StatusBar backgroundColor="rgba(0,0,0,0.9)" barStyle="light-content" />
      <GestureHandlerRootView style={styles.container}>
        <View style={styles.backdrop}>
          <TouchableOpacity style={styles.closeButton} onPress={onCloseModal}>
            <MaterialIcons name="close" size={30} color="white" />
          </TouchableOpacity>
          
          <PanGestureHandler onGestureEvent={panHandler}>
            <Animated.View style={styles.imageContainer}>
              <PinchGestureHandler onGestureEvent={pinchHandler}>
                <Animated.View>
                  <TapGestureHandler
                    onGestureEvent={doubleTapHandler}
                    numberOfTaps={2}
                  >
                    <Animated.View>
                      <Animated.Image
                        source={{ uri: imageUri }}
                        style={[styles.image, animatedStyle]}
                        resizeMode="contain"
                      />
                    </Animated.View>
                  </TapGestureHandler>
                </Animated.View>
              </PinchGestureHandler>
            </Animated.View>
          </PanGestureHandler>
        </View>
      </GestureHandlerRootView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.9)",
    justifyContent: "center",
    alignItems: "center",
  },
  closeButton: {
    position: "absolute",
    top: 50,
    right: 20,
    zIndex: 1,
    padding: 10,
  },
  imageContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  image: {
    width: screenWidth,
    height: screenHeight * 0.8,
  },
});

export default ImageZoomModal;
