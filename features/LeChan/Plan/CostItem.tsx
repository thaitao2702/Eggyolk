import { useAlert } from "@/hooks/useAlert";
import { useEffect, useState } from "react";
import { BASE_URL } from "./const";
import * as ImagePicker from "expo-image-picker";
import { AlertType } from "@/interface";
import {
  TextInput,
  View,
  Text,
  TouchableOpacity,
  Image,
  DeviceEventEmitter,
  Linking,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { ChevronRight } from "@/components/SVGIcons";
import ImagePreview from "@/components/lechan/ImagesPreview";
import { MaterialIcons } from "@expo/vector-icons";
import MainButton from "@/components/buttons/MainButton";
import { useStore } from "react-redux";
import { RootState } from "@/store";
import Permission from "@/components/lechan/Permission";
import { Role } from "@/interface/lechan";
import { keepLocalCopy, pick } from "@react-native-documents/picker";
import { ImageManipulator } from "expo-image-manipulator";
import {
  FlipType,
  SaveFormat,
  useImageManipulator,
} from "expo-image-manipulator";

type UpdateDataType = {
  id: number;
  name: string;
  images?: any[];
  files?: any[];
  amount: number;
  note?: string;
  costType: "bill" | "no_bill";
  employeeType: "drv" | "ops";
  invoice_number?: string;
  deleteId?: number;
};

type CostItemType = {
  id: number;
  cost_name: string;
  invoice_number?: string;
  name: string;
  amount_propose: number;
  amount_approve: number;
  type_cost: "bill" | "no_bill";
  state: "waiting" | "approved";
  type_employee: "drv" | "ops";
  images: {
    id: number;
    name: string;
    url: string;
  }[];
  files: {
    id: number;
    name: string;
    mimetype: string;
    url: string;
  }[];
  note?: string;
};

type CostType = {
  id: number;
  name: string;
};

type CameraUpdateDataType = {
  uris: string[];
  type: "cost" | "step";
  id: string;
};

type CostItemPropsType = {
  data: CostItemType;
  onUpdate: (props: UpdateDataType) => void;
  onShowCamera?: () => void;
  onDeleteImage?: (image: string) => void;
  isUpdating?: boolean;
} & CostType;

const CostItem = ({
  name,
  id,
  onUpdate,
  data,
  onShowCamera,
  isUpdating,
}: CostItemPropsType) => {
  const store = useStore();
  const role = (store.getState() as RootState).app.lechanProfile?.role as Role;
  const isDriver = role === Role.DRIVER;
  const isBill = data.type_cost === "bill";
  const [isShow, setIsShow] = useState(false);
  const [inputValue, setInputValue] = useState(
    data?.amount_propose
      ? data?.amount_propose?.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".")
      : ""
  );
  const [initialInputValue] = useState(inputValue);
  const [note, setNote] = useState(data?.note || "");
  const [invoiceNumber, setInvoiceNumber] = useState(
    data?.invoice_number || ""
  );

  const { showAlert } = useAlert();
  const isApproved = data?.state === "approved";
  const [approvedAmount, setApprovedAmount] = useState(
    data?.amount_approve
      ? data?.amount_approve?.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".")
      : "0"
  );

  const [images, setImages] = useState<any[]>(() =>
    (data.files || [])
      .filter((item) => item.mimetype.startsWith("image"))
      .map((item) => ({
        isDeleteAble: true,
        url: item.url,
        name: item.name,
        id: item.id,
      }))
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

  useEffect(() => {
    if (data?.amount_propose != undefined)
      setInputValue(
        data?.amount_propose?.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".")
      );
  }, [data.amount_propose]);

  useEffect(() => {
    if (data?.amount_approve != undefined)
      setApprovedAmount(
        data?.amount_approve?.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".")
      );
  }, [data.amount_approve]);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (status !== "granted") {
      showAlert({ message: "Chọn ảnh thất bại", type: AlertType.danger });
    } else {
      const result = await ImagePicker.launchImageLibraryAsync({
        allowsEditing: false,
      });

      if (!result.canceled) {
        const resizedImageUri = await resize(result?.assets[0].uri);
        const newImages = [...images, resizedImageUri];
        setImages(newImages);
        onUpdate({
          id,
          name,
          amount: Number(inputValue?.replace(/\./g, "")),
          images: [
            ...images.filter((image) => typeof image === "string"),
            resizedImageUri,
          ],
          files: updateFiles,
          employeeType: data.type_employee,
          costType: data.type_cost,
        });
        console.log("image update", [
          ...images.filter((image) => typeof image === "string"),
          resizedImageUri,
        ]);
      }
    }
  };

  const onDeleteImage = (deleteImage: any) => {
    const deleteImageUrl = deleteImage?.url ?? deleteImage;
    const newImages = images.filter((image) => {
      const url = typeof image === "string" ? image : image?.url;
      return url !== deleteImageUrl;
    });
    setImages(newImages);
    const deleteId = deleteImage?.id;
    onUpdate({
      id,
      name,
      files: updateFiles,
      amount: Number(inputValue?.replace(/\./g, "")),
      images: newImages.filter((image) => typeof image === "string"),
      employeeType: data.type_employee,
      costType: data.type_cost,
      deleteId: deleteId,
    });
  };
  const [updateFiles, setUpdateFiles] = useState<any[]>([]);
  console.log("updateFiles", updateFiles);
  const [files, setFiles] = useState<any[]>(() =>
    (data.files || [])
      .filter((item) => !item.mimetype.startsWith("image"))
      .map((item) => ({
        isDeleteAble: false,
        uri: item.url,
        name: item.name,
      }))
  );

  const handleDeleteFile = (file: any) => {
    setFiles((prev) => prev.filter((item) => item.uri !== file.uri));

    onUpdate({
      id,
      name,
      amount: Number(inputValue?.replace(/\./g, "")),
      images,
      files: updateFiles.filter((item) => item.uri !== file.uri),
      employeeType: data.type_employee,
      costType: data.type_cost,
    });
  };

  const pickFile = async () => {
    try {
      const [{ name: fileName, uri, type }] = await pick();
      const [copyResult] = await keepLocalCopy({
        files: [
          {
            uri,
            fileName: fileName ?? "fallback-name",
          },
        ],
        destination: "documentDirectory",
      });
      if (copyResult.status === "success") {
        const fileData = {
          name: fileName,
          type,
          uri: copyResult.localUri,
          isDeleteAble: true,
        };
        onUpdate({
          id,
          name,
          amount: Number(inputValue?.replace(/\./g, "")),
          images,
          files: [...updateFiles, fileData],
          employeeType: data.type_employee,
          costType: data.type_cost,
        });
        setFiles((prev) => [...prev, fileData]);
        setUpdateFiles((prev) => [...prev, fileData]);
      }
    } catch (err: unknown) {
      // see error handling
    }
  };

  useEffect(() => {
    if (!isBill) return;
    let subscription: any;
    const initCameraEventListener = () => {
      const subscription = DeviceEventEmitter.addListener(
        "CAMERA_UPDATE", // Event name
        (event) => {
          if (event?.type === "cost" && event?.id === id?.toString()) {
            // Images from camera are already resized, no need to resize again
            const newImages = [...images, ...event.uris];
            setImages(newImages);
            onUpdate({
              id,
              name,
              files: updateFiles,
              amount: Number(inputValue?.replace(/\./g, "")),
              images: newImages.filter((image) => typeof image === "string"),
              employeeType: data.type_employee,
              costType: data.type_cost,
            });
          }
        }
      );
    };
    initCameraEventListener();

    return () => subscription && subscription.remove();
  }, [images, inputValue, updateFiles]);

  return (
    <>
      <View
        className=" relative justify-between items-center px-4 border border-[#E4E4E4] mt-1"
        style={{ borderRadius: 10 }}
      >
        <LinearGradient
          colors={["#FFFFFF", "#E4E4E4"]}
          className="absolute bottom-0 left-0 right-0 top-0 "
          style={{ borderRadius: 10 }}
        />
        <TouchableOpacity
          className="h-[46px] flex-row justify-between items-center"
          activeOpacity={0.8}
          onPress={() => setIsShow((prev) => !prev)}
        >
          <Text className="text-sm font-bold text-[#133E87] w-1/2">{name}</Text>
          <View className="flex-row items-center justify-end w-1/2 ">
            <TextInput
              className=" px-2.5 text-sm  font-pregular w-[120px] h-[26px] bg-[#E2E2E2] text-black rounded-[10px] border border-[#c9c9c9]"
              value={approvedAmount ?? ""}
              editable={false}
              placeholder="Duyệt"
              placeholderTextColor="#A0A0AB"
              keyboardType="numeric"
              onChangeText={(e) => {
                const formattedValue = e?.replace(/[^0-9]/g, "");
                setApprovedAmount(
                  formattedValue?.replace(/\B(?=(\d{3})+(?!\d))/g, ".")
                );
              }}
            />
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
            <View className="flex-row w-full py-1 ">
              <TextInput
                className=" px-2.5 text-sm  font-pregular h-[26px] bg-[#E2E2E2] text-black rounded-[10px] border border-[#c9c9c9] flex-1/2 mr-2"
                style={{ flex: 0.5 }}
                value={inputValue ?? ""}
                placeholder="Nhập đề xuất"
                placeholderTextColor="#A0A0AB"
                keyboardType="numeric"
                onChangeText={(e) => {
                  const formattedValue = e?.replace(/[^0-9]/g, "");
                  setInputValue(
                    formattedValue?.replace(/\B(?=(\d{3})+(?!\d))/g, ".")
                  );
                }}
                onBlur={() => {
                  if (
                    inputValue &&
                    inputValue !==
                      data?.amount_propose
                        ?.toString()
                        .replace(/\B(?=(\d{3})+(?!\d))/g, ".") &&
                    inputValue !== initialInputValue
                  )
                    onUpdate({
                      id,
                      name,
                      amount: Number(inputValue?.replace(/\./g, "")),
                      images: images.filter(
                        (image) => typeof image === "string"
                      ),
                      files: updateFiles,
                      employeeType: data.type_employee,
                      costType: data.type_cost,
                    });
                }}
              />
              <TextInput
                className=" px-2.5 text-sm  font-pregular h-[26px] bg-[#E2E2E2] text-black rounded-[10px] border border-[#c9c9c9]"
                style={{ flex: 0.5 }}
                value={approvedAmount ? approvedAmount?.toString() : ""}
                editable={false}
                placeholder="Duyệt"
                placeholderTextColor="#A0A0AB"
                keyboardType="numeric"
                onBlur={() => {}}
              />
            </View>
            {!isBill && (
              <TextInput
                className=" px-2.5 text-sm  font-pregular h-[26px] bg-[#E2E2E2] text-black rounded-[10px] border border-[#c9c9c9] w-full mb-2 mt-1"
                style={{ flex: 0.5 }}
                value={note ?? ""}
                placeholder="Nhập ghi chú"
                placeholderTextColor="#A0A0AB"
                keyboardType="default"
                onChangeText={(e) => {
                  setNote(e);
                }}
                onBlur={() => {
                  onUpdate({
                    id,
                    name,
                    amount: Number(inputValue?.replace(/\./g, "")),
                    note,
                    files: updateFiles,
                    employeeType: data.type_employee,
                    costType: data.type_cost,
                  });
                }}
              />
            )}
            {isBill && (
              <TextInput
                className=" px-2.5 text-sm  font-pregular h-[26px] bg-[#E2E2E2] text-black rounded-[10px] border border-[#c9c9c9] w-full mt-1"
                style={{ flex: 0.5 }}
                value={invoiceNumber ?? ""}
                placeholder="Nhập số hóa đơn"
                placeholderTextColor="#A0A0AB"
                keyboardType="default"
                onChangeText={(e) => {
                  setInvoiceNumber(e);
                }}
                onBlur={() => {                  
                  onUpdate({
                    id,
                    name,
                    amount: Number(inputValue?.replace(/\./g, "")),
                    note,
                    files: updateFiles,
                    employeeType: data.type_employee,
                    costType: data.type_cost,
                    invoice_number: invoiceNumber,
                  });
                }}
              />
            )}
            {isBill && (
              <>
                {images?.length > 0 && (
                  <View className="mt-4">
                    <ImagePreview
                      images={images}
                      onDelete={(image) => {
                        onDeleteImage(image);
                      }}
                      getImage={(image) => {
                        return image?.url ? BASE_URL + image?.url : image;
                      }}
                      isImageDeleteAble={(image) => true}
                      isDeleteAble={true}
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

                <View className="flex-row justify-between py-2">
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
                    isDisabled={isUpdating}
                  />
                  <MainButton
                    title="Tải file"
                    onPress={() => {
                      pickFile();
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
                    isDisabled={isUpdating}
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
                    isDisabled={isUpdating}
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

export default CostItem;
