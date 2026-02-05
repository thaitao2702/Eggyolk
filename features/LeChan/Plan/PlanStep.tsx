import { View, Text, TouchableOpacity, Image } from "react-native";
import { BASE_URL, PlanStatusConfig } from "./const";
import {
  getNextStatus,
  ImageDataType,
  PlanStatus,
  PlanStatusType,
} from "./type";
import { LinearGradient } from "expo-linear-gradient";
import { useEffect, useState } from "react";
import { ChevronRight } from "@/components/SVGIcons";
import ImagePreview from "@/components/lechan/ImagesPreview";
import MainButton from "@/components/buttons/MainButton";
import * as ImagePicker from "expo-image-picker";
import { useAlert } from "@/hooks/useAlert";
import { AlertType } from "@/interface";
import ConfirmModal from "@/components/ConfirmModal";

import { ImageManipulator } from "expo-image-manipulator";
import {
  FlipType,
  SaveFormat,
  useImageManipulator,
} from "expo-image-manipulator";

type PlanStepPropsType = {
  planType: string;
  planStatus: PlanStatusType;
  currentStatus?: PlanStatusType;
  config: any;
  onShowCamera?: () => void;
  onSubmit?: (images: string[]) => void;
  onUpdateImage?: (images: string[]) => void;
  onDeleteImage?: (image: string) => void;
  images: (string | ImageDataType)[];
  isActive?: boolean;
  onOpen?: (step: PlanStatusType) => void;
  isSubmiting?: boolean;
  limitedImage?: any;
};

const PlanStep = ({
  planType,
  planStatus,
  currentStatus,
  config,
  onShowCamera,
  onSubmit,
  onUpdateImage,
  images,
  isActive: isActiveProp,
  onOpen,
  onDeleteImage,
  isSubmiting,
  limitedImage ,
}: PlanStepPropsType) => {
  console.log('limitedImage', limitedImage)
  const { showAlert } = useAlert();
  const planStatusText = config?.[planType as string]?.text;
  const [isShow, setIsShow] = useState(isActiveProp);
  const [isShowConfirmModal, setIsShowConfirmModal] = useState(false);
  const isActive = planStatus === currentStatus;
  const isDone = currentStatus === "done";
  const isPassed = currentStatus
    ? PlanStatus[planStatus] < PlanStatus[currentStatus]
    : false;
  const canShow = !(isDone || isPassed);
  const [imageUris, setImageUris] = useState<string[]>(
    (images || []).map((image) =>
      typeof image === "string" ? image : BASE_URL + image.url
    )
  );

  const resize = async (imageUri: string) => {
    // Get image dimensions first
    try {
      const { width, height } = await Image.getSize(imageUri);
      const maxDim = 1024;
      let targetWidth = width;
      let targetHeight = height;

      if (width > height && width > maxDim) {
        targetWidth = maxDim;
        targetHeight = Math.round((height / width) * maxDim);
      } else if (height >= width && height > maxDim) {
        targetHeight = maxDim;
        targetWidth = Math.round((width / height) * maxDim);
      }

      const context = ImageManipulator.manipulate(imageUri);
      const image = await context
        .resize({ width: targetWidth, height: targetHeight })
        .renderAsync();
      const result = await image.saveAsync({
        format: SaveFormat.JPEG,
      });
      return result?.uri;
    } catch (error) {
      console.error("Error resizing image:", error);
      return imageUri; // Return original URI if resize fails
    }
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (status !== "granted") {
      showAlert({ message: "Chọn ảnh thất bại", type: AlertType.danger });
    } else {
      const result = await ImagePicker.launchImageLibraryAsync({
        allowsEditing: false,
      });

      if (!result.canceled) {
        const resizeImageUri = await resize(result.assets[0].uri);
        console.log("resizeImageUri", resizeImageUri);
        onUpdateImage && onUpdateImage([resizeImageUri]);
      }
    }
  };

  useEffect(() => {
    if (images && images?.length >= 0)
      setImageUris(
        (images || []).map((image) =>
          typeof image === "string" ? image : BASE_URL + image.url
        )
      );
  }, [images]);

  return (
    <>
      <View
        className="relative justify-between items-center px-4 mt-2 py-2"
        style={{
          borderRadius: 10,
          borderColor: isActive ? "#133E87" : "#E4E4E4",
          borderWidth: 3,
          backgroundColor: isDone || isPassed ? "#4B85F1" : "#E4E4E4",
        }}
      >
        <TouchableOpacity
          className="h-[36px] flex-row justify-between items-center"
          activeOpacity={0.8}
          onPress={() =>
            (isActive || isPassed) &&
            setIsShow((prev) => {
              if (prev === false && onOpen) onOpen(planStatus);
              return !prev;
            })
          }
        >
          <Text
            className="text-sm font-bold flex-1"
            style={{ color: isDone || isPassed ? "white" : "#133E87" }}
          >
            {planStatusText}
          </Text>
          <View className="flex-row items-center justify-end ">
            <View
              style={{
                transform: [{ rotate: isShow ? "90deg" : "0deg" }],
                marginLeft: 6,
              }}
            >
              <ChevronRight
                stroke={isDone ? "white" : "#133E87"}
                width={20}
                height={20}
              />
            </View>
          </View>
        </TouchableOpacity>
        {isShow && (
          <>
            {imageUris.length > 0 && (
              <View className="mt-4">
                <ImagePreview
                  images={imageUris}
                  onDelete={(image) => {
                    onDeleteImage && onDeleteImage(image);
                  }}
                  isDeleteAble={isActive}
                />
              </View>
            )}

            {!isActive ? null : (
              <>
                {limitedImage?.length - imageUris.length > 0 && (
                  <View className="mt-4">
                    <Text style={{ color: "gray" }}>
                      Cần tải {limitedImage.length} ảnh
                    </Text>
                    {limitedImage.map((item: any) => <Text style={{ color: "gray" }} key={item.label}>- {item.label}</Text> )}
                  </View>
                )}
                <View className="w-full">
                  <View className="flex-row justify-between ">
                    <MainButton
                      title="Tải ảnh lên"
                      onPress={() => {
                        pickImage();
                      }}
                      rippleColor="#ffd16f"
                      style={{
                        height: 36,
                        borderRadius: 10,
                        borderWidth: 1,
                        borderColor: "white",
                        backgroundColor: "#E89F02",
                        marginTop: 16,
                        flex: 1,
                        marginRight: 8,
                      }}
                      isDisabled={isSubmiting}
                    />
                    <MainButton
                      title="Chụp ảnh"
                      onPress={() => {
                        onShowCamera && onShowCamera();
                      }}
                      rippleColor="#ffd16f"
                      style={{
                        height: 36,
                        borderRadius: 10,
                        borderWidth: 1,
                        borderColor: "white",
                        backgroundColor: "#E89F02",
                        marginTop: 16,
                        width: "100%",
                        flex: 1,
                      }}
                      isDisabled={isSubmiting}
                    />
                  </View>
                  <MainButton
                    title="Xác nhận"
                    onPress={() => {
                      setIsShowConfirmModal(true);
                    }}
                    isLoading={isSubmiting}
                    rippleColor={
                      imageUris.length < limitedImage.length ? "grey" : "#ffd16f"
                    }
                    style={{
                      height: 36,
                      borderRadius: 10,
                      borderWidth: 1,
                      borderColor: "white",
                      backgroundColor:
                        imageUris.length < limitedImage.length ? "grey" : "#E89F02",
                      marginTop: 8,
                      width: "100%",
                    }}
                    isDisabled={imageUris.length < limitedImage.length || isSubmiting}
                  />
                </View>
              </>
            )}
          </>
        )}
      </View>

      <ConfirmModal
        isVisible={isShowConfirmModal}
        onClose={() => setIsShowConfirmModal(false)}
        title="Xác nhận gửi"
        onPressMainBtn={() => {
          setIsShowConfirmModal(false);
          onSubmit && onSubmit(imageUris);
        }}
        mainBtnTitle="Xác nhận"
        secondaryBtnTitle="Hủy"
        onPressSecondaryBtn={() => setIsShowConfirmModal(false)}
        isLoadingMainBtn={isSubmiting}
        mainBtnStyle={{ backgroundColor: "#E89F02" }}
        mainBtnProps={{ rippleColor: "#ffd16f" }}
      >
        <View className="px-6 py-4">
          <Text className="text-center text-base text-gray-700">
            Bạn có chắc chắn muốn gửi {imageUris.length} hình ảnh này không?
          </Text>
        </View>
      </ConfirmModal>
    </>
  );
};

export default PlanStep;
