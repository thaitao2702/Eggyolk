import {
  Modal,
  View,
  Text,
  Pressable,
  StyleSheet,
  ViewStyle,
  StyleProp,
  TextStyle,
  useWindowDimensions,
  TouchableOpacity,
  KeyboardAvoidingView,
  StatusBar,
  Platform,
} from "react-native";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import {
  GestureHandlerRootView,
  TouchableWithoutFeedback,
} from "react-native-gesture-handler";

export type ModalPropsType = {
  isVisible: boolean;
  children: React.ReactNode;
  onClose: () => void;
  title?: string;
  styles?: {
    modalBackground?: StyleProp<ViewStyle>;
    modalContainer?: StyleProp<ViewStyle>;
    modalContent?: StyleProp<ViewStyle>;
    titleContainer?: StyleProp<ViewStyle>;
    title?: StyleProp<TextStyle>;
    closeBtn?: StyleProp<ViewStyle>;
  };
  style?: StyleProp<ViewStyle>;
  animationType?: "slide" | "fade" | "none";
  showCloseBtn?: boolean;
  onShow?: () => void;
};

const ModalComponent = ({
  isVisible,
  children,
  onClose,
  title,
  styles: stylesProp,
  animationType = "slide",
  showCloseBtn = true,
  onShow,
}: ModalPropsType) => {
  const { width, height } = useWindowDimensions();
  const isIOS = Platform.OS === "ios";
  const fullViewHeight = isIOS
    ? height
    : height + (StatusBar.currentHeight || 0);
  return (
    <>
      {isVisible && (
        <View
          style={[
            {
              position: "absolute",
              zIndex: 20,
              top: 0,
              left: 0,
              width: width,
              height: height,
              flex: 1,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: "rgba(0,0,0,0.5)",
            },
            stylesProp?.modalBackground,
          ]}
        />
      )}
      <Modal
        animationType={animationType}
        transparent={true}
        visible={isVisible}
        onShow={onShow}
        statusBarTranslucent
      >
        <GestureHandlerRootView>
          <View
            style={[
              {
                width,
                height,
                alignItems: "center",
                justifyContent: "flex-end",
                backgroundColor: "transparent",
                zIndex: 10,
              },
              stylesProp?.modalBackground,
            ]}
          >
            <TouchableOpacity
              className="flex-1 w-full"
              style={{ width }}
              onPress={() => {}}
            >
              <KeyboardAvoidingView
                className="flex-1 justify-end w-full"
                behavior="padding"
              >
                <TouchableOpacity
                  className="flex-1 justify-end w-full"
                  onPress={() => {
                    onClose();
                  }}
                  style={[stylesProp?.modalContainer]}
                  activeOpacity={1}
                  touchSoundDisabled
                >
                  <TouchableOpacity
                    style={[styles.modalContent, stylesProp?.modalContent]}
                    touchSoundDisabled
                    activeOpacity={1}
                    onPress={() => {}}
                  >
                    {title ? (
                      <View
                        style={[
                          styles.titleContainer,
                          stylesProp?.titleContainer,
                        ]}
                      >
                        <Text
                          className=" text-gray-700 font-semibold"
                          style={[styles.title, stylesProp?.title]}
                        >
                          {title}
                        </Text>
                      </View>
                    ) : undefined}
                    {showCloseBtn && (
                      <View style={[styles.closeBtn, stylesProp?.closeBtn]}>
                        <TouchableOpacity
                          onPress={() => {
                            onClose();
                          }}
                          activeOpacity={0.8}
                        >
                          <MaterialIcons
                            name="close"
                            color="#18181B"
                            size={28}
                          />
                        </TouchableOpacity>
                      </View>
                    )}
                    {children}
                  </TouchableOpacity>
                </TouchableOpacity>
              </KeyboardAvoidingView>
            </TouchableOpacity>
          </View>
        </GestureHandlerRootView>
      </Modal>
    </>
  );
};

export default ModalComponent;

const styles = StyleSheet.create({
  modalContent: {
    position: "absolute",
    height: "86%",
    width: "100%",
    backgroundColor: "white",
    borderTopRightRadius: 18,
    borderTopLeftRadius: 18,
    bottom: 0,
    zIndex: 10,
    overflow: "hidden",
  },
  titleContainer: {
    height: 60,
    backgroundColor: "white",
    borderTopRightRadius: 10,
    borderTopLeftRadius: 10,
    paddingHorizontal: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: {
    fontSize: 16,
  },
  closeBtn: {
    zIndex: 100,
    height: 60,
    width: 40,
    justifyContent: "center",
    alignContent: "center",
    position: "absolute",
    top: 0,
    right: 0,
  },
});
