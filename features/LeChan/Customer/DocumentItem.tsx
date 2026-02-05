import { ChevronRight } from "@/components/SVGIcons";
import { useState } from "react";
import { TouchableOpacity, View, Text, Linking } from "react-native";
import { RouteType } from "./type";
import { useController, useFormContext, useWatch } from "react-hook-form";
import { HeightProvider } from "@/components/HeightContextProvider";
import Title from "@/components/lechan/Title";
import FieldValue from "@/components/lechan/FieldValue";
import { AsyncDropdownSelectionField } from "@/components/lechan/AsyncDropdownSelection";
import {
  getContainerTypeApi,
  getRouteApi,
  getShippingLineApi,
  getTruckTypeApi,
  getWareHouseApi,
} from "@/providers/SelectionContext";
import FormTextInput from "@/components/form/Input";
import TimeSelector from "@/components/lechan/TimeSelector";
import MainButton from "@/components/buttons/MainButton";
import ImagePreview from "@/components/lechan/ImagesPreview";
import { BASE_URL } from "@/constants/Lechan";

type DocumentItemProps = {
  fieldName: string;
  rules?: any;
  index: number;
  pickFile?: (fieldName: string, documentId: number) => void;
  pickImage?: (fieldName: string, documentId: number) => void;
};

const DocumentItem = ({
  fieldName,
  rules,
  index,
  pickFile,
  pickImage,
}: DocumentItemProps) => {
  const [isShowDetail, setIsShowDetail] = useState(false);
  const { resetField, getValues, setValue, control } = useFormContext();
  const {
    field,
    fieldState: { error },
  } = useController({
    name: fieldName,
    control,
    rules,
  });

  const data = getValues(fieldName) || {};
  const { name, id, updateType } = data;
  const images =
    data?.attachments?.filter(
      (item: any) => item.type?.startsWith("image") && !item.markAsDelete
    ) || [];
  const files =
    data?.attachments?.filter(
      (item: any) => !item.type?.startsWith("image") && !item.markAsDelete
    ) || [];

  const onDeleteImage = (image: any) => {
    const fieldData = getValues(fieldName) || {};
    const attachmentData = fieldData.attachments.find(
      (item: any) => item.url === image.url
    );
    const isAttachmentSaved = attachmentData?.isSaved;
    const updatedAttachments = fieldData.attachments.filter(
      (item: any) => item.url !== image.url
    );
    const updateData = {
      ...fieldData,
      attachments: [
        ...updatedAttachments,
        ...(isAttachmentSaved
          ? [{ ...attachmentData, markAsDelete: true }]
          : []),
      ],
    };
    setValue(fieldName, updateData);
  };

  const onDeleteFile = (file: any) => {
    const fieldData = getValues(fieldName) || {};
    const updatedAttachments = fieldData.attachments.filter(
      (item: any) => item.url !== file.url
    );
    const attachmentData = fieldData.attachments.find(
      (item: any) => item.url === file.url
    );
    const isAttachmentSaved = attachmentData?.isSaved;
    const updateData = {
      ...fieldData,
      attachments: [
        ...updatedAttachments,
        ...(isAttachmentSaved
          ? [{ ...attachmentData, markAsDelete: true }]
          : []),
      ],
    };
    setValue(fieldName, updateData);
  };

  if (updateType === "delete") return <></>;

  return (
    <View className="py-2 ">
      <View className="rounded-[10px]" style={{ backgroundColor: "#ffffffdb" }}>
        <TouchableOpacity
          className="h-[52px] flex-row justify-between items-center px-2.5"
          activeOpacity={0.8}
          onPress={() => setIsShowDetail((prev) => !prev)}
        >
          <Text
            className="font-bold text-lg text-[#133E87] flex-1"
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {name}
          </Text>
          <View className="flex-row items-center">
            <View
              style={{
                transform: [{ rotate: isShowDetail ? "90deg" : "0deg" }],
                marginLeft: 6,
              }}
            >
              <ChevronRight width={20} height={20} />
            </View>
          </View>
        </TouchableOpacity>
        {isShowDetail && (
          <View className="px-3">
            <>
              {images.length > 0 && (
                <View className="mt-4">
                  <ImagePreview
                    images={images}
                    getImage={(imageData) =>
                      !imageData?.isUploaded
                        ? imageData?.url
                        : BASE_URL + imageData?.url
                    }
                    isDeleteAble={true}
                    isImageDeleteAble={() => true}
                    onDelete={onDeleteImage}
                  />
                </View>
              )}
            </>
            <>
              {files.length > 0 && (
                <View className="mt-4 w-full">
                  {files.map((file: any) => (
                    <TouchableOpacity
                      key={file.url}
                      className="w-full items-center bg-[#DADADA] relative my-1 p-2 rounded"
                      activeOpacity={0.8}
                      onPress={() => {
                        // Handle file download
                        file.uri && Linking.openURL(BASE_URL + file.uri);
                      }}
                    >
                      <Text className="text-[#133E87]">{file.name}</Text>
                      {file && (
                        <TouchableOpacity
                          onPress={() => onDeleteFile(file)}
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
            </>
            <View className="flex-row justify-between pb-2">
              <MainButton
                title="Tải ảnh"
                onPress={() => {
                  pickImage?.(
                    fieldName,
                    field.value?.id || field.value?.documentId
                  );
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
                //isDisabled={isSubmiting}
              />
              <MainButton
                title="Tải file"
                onPress={() => {
                  pickFile?.(
                    fieldName,
                    field.value?.id || field.value?.documentId
                  );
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
                //isDisabled={isSubmiting}
              />
            </View>
          </View>
        )}
      </View>
    </View>
  );
};

export default DocumentItem;
