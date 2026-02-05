import {
  View,
  Text,
  TouchableOpacity,
  DeviceEventEmitter,
  Linking,
} from "react-native";
import { pick, keepLocalCopy } from "@react-native-documents/picker";
import { BASE_URL, PlanStatusConfig } from "./const";
import {
  EOrderDataType,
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
import { set } from "date-fns";

type EOrderListPropsType = {
  data: EOrderDataType[];
  onUpdateImage?: (image: string[]) => void;
  onDeleteImage?: (image: string) => void;
  isSubmiting?: boolean;
  onShowCamera?: () => void;
  onSubmit?: (updateData: string[]) => void;
  isEditAble?: boolean;
  isDisabled?: boolean;
};

const EOrderList = ({
  data,
  onUpdateImage,
  onDeleteImage,
  isSubmiting,
  onShowCamera,
  onSubmit,
  isEditAble = false,
  isDisabled = false,
}: EOrderListPropsType) => {
  console.log("data", data);
  const [images, setImages] = useState<
    { url: string; isDeleteAble: boolean }[]
  >(() =>
    (data || [])
      .filter((item) => item.file_type.startsWith("image"))
      .map((item) => ({ isDeleteAble: false, url: item.file_url }))
  );
  const { showAlert } = useAlert();
  const [isShow, setIsShow] = useState(false);
  const [updateData, setUpdateData] = useState<any[]>([]);

  const [files, setFiles] = useState<any[]>(() =>
    (data || [])
      .filter((item) => !item.file_type.startsWith("image"))
      .map((item) => ({
        isDeleteAble: false,
        uri: item.file_url,
        name: item.file_name,
      }))
  );

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (status !== "granted") {
      showAlert({ message: "Chọn ảnh thất bại", type: AlertType.danger });
    } else {
      const result = await ImagePicker.launchImageLibraryAsync({
        allowsEditing: false,
      });

      if (!result.canceled) {
        console.log("result.assets[0]", result.assets[0]);
        setImages((prev) => [
          ...prev,
          { isDeleteAble: true, url: result.assets[0]?.uri },
        ]);
        setUpdateData((prev) => [...prev, result.assets[0]]);
        onUpdateImage && onUpdateImage([result?.assets[0]?.uri]);
      }
    }
  };

  const pickFile = async () => {
    try {
      const [{ name, uri, type }] = await pick();
      const [copyResult] = await keepLocalCopy({
        files: [
          {
            uri,
            fileName: name ?? "fallback-name",
          },
        ],
        destination: "documentDirectory",
      });
      if (copyResult.status === "success") {
        const fileData = {
          name,
          type,
          uri: copyResult.localUri,
          isDeleteAble: true,
        };
        setUpdateData((prev) => [...prev, fileData]);
        setFiles((prev) => [...prev, fileData]);
      }
    } catch (err: unknown) {
      // see error handling
    }
  };

  const handleDeleteFile = (file: any) =>
    setFiles((prev) => prev.filter((item) => item.uri !== file.uri));

  useEffect(() => {
    if (data && data?.length >= 0)
      setImages(() =>
        data
          .filter((item) => item.file_type.startsWith("image"))
          .map((item) => ({ isDeleteAble: false, url: item.file_url }))
      );
  }, [data]);

  useEffect(() => {
    let subscription: any;
    const initCameraEventListener = () => {
      subscription = DeviceEventEmitter.addListener(
        "CAMERA_UPDATE",
        (event) => {
          if (event?.type === "e-order") {
            console.log("event camera", event.uris);
            setUpdateData((prev) => [...prev, ...event.uris]);
            setImages((prev) => [
              ...prev,
              ...event.uris.map((uri: any) => ({
                isDeleteAble: true,
                url: uri,
              })),
            ]);
          }
        }
      );
    };
    initCameraEventListener();

    return () => subscription && subscription.remove();
  }, []);

  return (
    <>
      <View
        className="relative justify-between items-center px-4 border-[#E4E4E4] mt-2 py-2 border-2 bg-white"
        style={{
          borderRadius: 10,
        }}
      >
        <TouchableOpacity
          className="h-[36px] flex-row justify-between items-center"
          activeOpacity={0.8}
          onPress={() => setIsShow((prev) => !prev)}
        >
          <Text className="text-base text-[#133E87] font-bold flex-1">
            Lệnh điện tử
          </Text>
          <View className="flex-row items-center justify-end ">
            <View
              style={{
                transform: [{ rotate: isShow ? "90deg" : "0deg" }],
                marginLeft: 6,
              }}
            >
              <ChevronRight stroke="#133E87" width={20} height={20} />
            </View>
          </View>
        </TouchableOpacity>
        {isShow && (
          <>
            {images.length > 0 && (
              <View className="mt-4">
                <ImagePreview
                  images={images}
                  getImage={(imageData) =>
                    imageData.isDeleteAble
                      ? imageData.url
                      : BASE_URL + imageData.url
                  }
                  isDeleteAble={true}
                  isImageDeleteAble={(imageData) => imageData.isDeleteAble}
                  onDelete={(image) => {
                    onDeleteImage && onDeleteImage(image);
                    setImages((prev) =>
                      prev.filter((item) => item.url !== image.url)
                    );
                    setUpdateData((prev) =>
                      prev.filter((item) => item !== image)
                    );
                  }}
                />
              </View>
            )}
            {files.length > 0 && (
              <View className="mt-4 w-full">
                {files.map((file) => (
                  <TouchableOpacity
                    key={file.uri}
                    className="w-full items-center bg-[#DADADA] relative my-1 p-2 rounded"
                    activeOpacity={0.8}
                    onPress={() => {
                      // Handle file download
                      file.uri && Linking.openURL(BASE_URL + file.uri);
                    }}
                  >
                    <Text className="text-[#133E87]">{file.name}</Text>
                    {file.isDeleteAble && (
                      <TouchableOpacity
                        onPress={() => handleDeleteFile(file)}
                        style={{
                          position: "absolute",
                          top: -6,
                          right: -6,
                          backgroundColor: "crimson",
                          borderRadius: 10,
                          width: 20,
                          height: 20,
                          justifyContent: "center",
                          alignItems: "center",
                        }}
                      >
                        <Text
                          style={{
                            color: "white",
                            fontSize: 12,
                          }}
                        >
                          X
                        </Text>
                      </TouchableOpacity>
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            )}
            {isEditAble && (
              <>
                <View className="w-full">
                  <View className="flex-row justify-between ">
                    <MainButton
                      title="Tải ảnh"
                      onPress={() => {
                        pickImage();
                      }}
                      rippleColor={isDisabled ? "#eaeaea" : "#ffd16f"}
                      style={{
                        height: 36,
                        borderRadius: 10,
                        borderWidth: 1,
                        borderColor: "white",
                        backgroundColor: isDisabled ? "#eaeaea" : "#E89F02",
                        marginTop: 16,
                        flex: 1,
                        marginRight: 8,
                      }}
                      isDisabled={isSubmiting || isDisabled}
                    />
                    <MainButton
                      title="Tải file"
                      onPress={() => {
                        pickFile();
                      }}
                      rippleColor={isDisabled ? "#eaeaea" : "#ffd16f"}
                      style={{
                        height: 36,
                        borderRadius: 10,
                        borderWidth: 1,
                        borderColor: "white",
                        backgroundColor: isDisabled ? "#eaeaea" : "#E89F02",
                        marginTop: 16,
                        flex: 1,
                        marginRight: 8,
                      }}
                      isDisabled={isSubmiting || isDisabled}
                    />
                    <MainButton
                      title="Chụp ảnh"
                      onPress={() => {
                        onShowCamera && onShowCamera();
                      }}
                      rippleColor={isDisabled ? "#eaeaea" : "#ffd16f"}
                      style={{
                        height: 36,
                        borderRadius: 10,
                        borderWidth: 1,
                        borderColor: "white",
                        backgroundColor: isDisabled ? "#eaeaea" : "#E89F02",
                        marginTop: 16,
                        width: "100%",
                        flex: 1,
                      }}
                      isDisabled={isSubmiting || isDisabled}
                    />
                  </View>
                  <MainButton
                    title="Xác nhận"
                    onPress={() => {
                      onSubmit && onSubmit(updateData);
                    }}
                    isLoading={isSubmiting}
                    rippleColor={isDisabled ? "#eaeaea" : "#ffd16f"}
                    //   rippleColor={
                    //     imageUris.length < limitedImage ? "grey" : "#ffd16f"
                    //   }
                    //isLoading={isSubmiting}
                    style={{
                      height: 36,
                      borderRadius: 10,
                      borderWidth: 1,
                      borderColor: "white",
                      backgroundColor: isDisabled ? "#eaeaea" : "#E89F02",
                      // backgroundColor:
                      //   imageUris.length < limitedImage ? "grey" : "#E89F02",
                      marginTop: 8,
                      width: "100%",
                    }}
                    isDisabled={isDisabled}
                  />
                </View>
              </>
            )}
          </>
        )}
      </View>
    </>
  );
};

export default EOrderList;
