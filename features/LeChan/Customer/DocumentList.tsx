import { ChevronRight } from "@/components/SVGIcons";
import { Route } from "expo-router/build/Route";
import { useState } from "react";
import { useController, useForm, useFormContext } from "react-hook-form";
import {
  TouchableOpacity,
  View,
  Text,
  ScrollView,
  Platform,
} from "react-native";
import { pick, keepLocalCopy } from "@react-native-documents/picker";

import * as ImagePicker from "expo-image-picker";
import DocumentItem from "./DocumentItem";
import { useAlert } from "@/hooks/useAlert";
import { AlertType } from "@/interface";
import axiosInstance from "@/lib/api";

export const postUploadDocument = async (data: FormData) => {
  const response = await axiosInstance.post(
    "consignment/customer/add_attachment",
    data,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );
  return response.data;
};

export const postDeleteDocuments = async (params: any) => {
  const response = await axiosInstance.post(`/attachment/delete`, { params });
  console.log("delete params", params);
  return response.data;
};

type DocumentListProps = {
  fieldName: string;
  control: any;
  rules?: any;
  status?: string;
  planType: string;
  onUploadSuccess?: () => void;
};

const DocumentList = ({
  planType,
  fieldName,
  control,
  rules,
  status,
  onUploadSuccess,
}: DocumentListProps) => {
  const {
    field,
    fieldState: { error },
  } = useController({
    name: fieldName,
    control,
    rules,
  });

  const { showAlert } = useAlert();
  const { resetField, getValues, setValue } = useFormContext();
  const [isShowList, setIsShowList] = useState(false);
  const data = getValues(fieldName) || {};

  const pickImage = async (fieldName: string, documentId: number) => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (status !== "granted") {
      showAlert({ message: "Chọn ảnh thất bại", type: AlertType.danger });
    } else {
      const result = await ImagePicker.launchImageLibraryAsync({
        allowsEditing: false,
      });
      console.log("pick image result", result);

      if (!result.canceled) {
        console.log("result.assets[0]", result.assets[0]);
        const fieldData = getValues(fieldName) || {};
        const updateData = {
          ...fieldData,
          attachments: [
            ...fieldData.attachments,
            {
              ...result.assets[0],
              url: result.assets[0].uri,
              type: result.assets[0].mimeType || result.assets[0].type,
              isUploaded: false,
              documentId,
            },
          ],
        };
        console.log("select image", result.assets[0]);
        setValue(fieldName, updateData);
      }
    }
  };

  const pickFile = async (fieldName: string, documentId: number) => {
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
          url: copyResult.localUri,
          isUploaded: false,
          documentId,
        };
        console.log("fileData", fileData);
        const fieldData = getValues(fieldName) || {};
        console.log("fieldData", fieldData);
        const updateData = {
          ...fieldData,
          attachments: [...(fieldData.attachments || []), fileData],
        };
        setValue(fieldName, updateData);
        console.log("set field", fieldName, updateData);
      }
    } catch (err: unknown) {
      console.log("pick file error", err);
      // see error handling
    }
  };

  const createFormData = (files: any, type: string, documentID: number) => {
    const data = new FormData();
    data.append("documentId", documentID + "");
    data.append("type", type);
    files.forEach((file: any) => {
      (data as any).append("files", {
        name: file.name || file.fileName,
        type: file.type,
        uri:
          Platform.OS === "android"
            ? file.url
            : file.url.replace("file://", ""),
      });
    });
    return data;
  };

  const updateUploadSuccessStatus = () => {
    const newData = (field.value || []).map((item: any) => {
      return {
        ...item,
        attachments: item.attachments.map((attachment: any) => ({
          ...attachment,
          isUploaded: true,
        })),
      };
    });
    setValue(fieldName, newData);
  };

  const updateDeleteFileFailStatus = () => {
    const newData = (field.value || []).map((item: any) => {
      return {
        ...item,
        attachments: item.attachments.map(
          ({ markAsDelete, ...restProps }: any) => ({
            ...restProps,
          })
        ),
      };
    });
    setValue(fieldName, newData);
  };

  const uploadFile = (files: any, documentId: number) => {
    try {
      console.log("run upload file", files, documentId);
      const formData = createFormData(files, planType, documentId);
      console.log("formData", formData);
      return postUploadDocument(formData);
    } catch (error) {
      console.log("upload file error", error);
    }
  };

  const onUpload = async () => {
    const data = getValues(fieldName) || [];
    console.log("upload data", data);
    const itemsToUploadByDocumentType = (data || [])
      .reduce((prev: any[], curr: any) => {
        return [
          ...prev,
          {
            documentId: curr.id || curr.documentId,
            files: curr.attachments.filter(
              (item: any) =>
                !item.isUploaded && !item.isSaved && !item.markAsDelete
            ),
          },
        ];
      }, [] as any[])
      .filter((item: any) => item.files.length > 0);

    const deleteAttachmentsIds = (data || [])
      .filter((item: any) => item.attachments && item.attachments.length > 0)
      .reduce((prev: any[], curr: any) => {
        return [
          ...prev,
          ...curr.attachments
            .filter((item: any) => item.markAsDelete)
            .map((i: any) => i.id),
        ];
      }, [] as any[]);

    console.log("deleteAttachmentsIds", deleteAttachmentsIds);
    console.log(
      "itemsToUploadByDocumentType",
      JSON.stringify(itemsToUploadByDocumentType)
    );

    if (
      itemsToUploadByDocumentType.length === 0 &&
      deleteAttachmentsIds.length === 0
    ) {
      showAlert({
        message: "Không có tài liệu để tải lên",
        type: AlertType.warning,
      });
      return;
    }

    let res: any;

    let deleteRes;
    if (deleteAttachmentsIds.length > 0) {
      try {
        deleteRes = await postDeleteDocuments({
          attachmentIds: deleteAttachmentsIds,
        });
        if (deleteRes?.result?.status === "SUCCESS") {
          console.log("deleteRes", deleteRes);
        } else {
          updateDeleteFileFailStatus();
        }
      } catch (err) {
        console.log("delete err", err);
      }
    }

    if (itemsToUploadByDocumentType.length > 0) {
      res = await Promise.all(
        itemsToUploadByDocumentType.map((itemsToUpload: any) => {
          return uploadFile(itemsToUpload?.files, itemsToUpload?.documentId);
        })
      ).catch((err) => {
        console.log("upload err", JSON.stringify(err));
      });

      console.log("upload res", JSON.stringify(res));
      if ((res || []).every((upload: any) => upload.status === "SUCCESS")) {
        console.log("upload res", res);
        updateUploadSuccessStatus();
      } else {
        console.log("upload failed", res);
      }
    }

    const deleteSuccess =
      deleteAttachmentsIds.length === 0 ||
      deleteRes?.result?.status === "SUCCESS";

    const uploadSuccess = (itemsToUploadByDocumentType.length =
      0 || (res || []).every((upload: any) => upload.status === "SUCCESS"));

    console.log("deleteSuccess", deleteSuccess);
    console.log("uploadSuccess", uploadSuccess);

    if (deleteSuccess && uploadSuccess) {
      showAlert({
        message: "Tải tài liệu thành công",
        type: AlertType.success,
      });
    } else {
      showAlert({
        message: "Tải tài liệu thất bại",
        type: AlertType.danger,
      });
    }
    onUploadSuccess?.();
  };

  return (
    <>
      <View className="py-2 ">
        <View
          className="rounded-[10px]"
          style={{ backgroundColor: "#ffffffdb" }}
        >
          <TouchableOpacity
            className="h-[52px] flex-row justify-between items-center px-2.5"
            activeOpacity={0.8}
            onPress={() => setIsShowList((prev) => !prev)}
          >
            <Text className="font-bold text-lg text-[#133E87] ">Tài liệu</Text>
            <View className="flex-row items-center">
              <TouchableOpacity
                onPress={() => {
                  onUpload();
                }}
                style={{
                  backgroundColor: "#40813F",
                  height: 32,
                  marginRight: 8,
                  borderRadius: 10,
                  alignItems: "center",
                  justifyContent: "center",
                  paddingHorizontal: 8,
                }}
                activeOpacity={0.8}
              >
                <Text className="text-white">Tải tài liệu</Text>
              </TouchableOpacity>
              <View
                style={{
                  transform: [{ rotate: isShowList ? "90deg" : "0deg" }],
                  marginLeft: 6,
                }}
              >
                <ChevronRight width={20} height={20} />
              </View>
            </View>
          </TouchableOpacity>

          {isShowList && field.value?.length > 0 && (
            <ScrollView className="p-2.5 " showsVerticalScrollIndicator={false}>
              {data.map((route: any, index: number) => (
                <DocumentItem
                  key={index}
                  fieldName={`${fieldName}.${index}`}
                  index={index}
                  pickFile={pickFile}
                  pickImage={pickImage}
                />
              ))}
            </ScrollView>
          )}
        </View>
      </View>
    </>
  );
};
export default DocumentList;
