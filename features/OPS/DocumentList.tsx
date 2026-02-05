import { ChevronRight } from "@/components/lechan/SVGIcons";
import { BASE_URL } from "@/constants/Lechan";
import { useAlert } from "@/hooks/useAlert";
import axiosInstance from "@/lib/api";
import { LinearGradient } from "expo-linear-gradient";
import { useState } from "react";
import { TouchableOpacity, View, Text, Linking, Platform } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { AlertType } from "@/interface";
import { keepLocalCopy, pick } from "@react-native-documents/picker";
import MainButton from "@/components/buttons/MainButton";
import ImagePreview from "@/components/lechan/ImagesPreview";

type DocumentListType = {
  data: DocumentType[];
  id: number;
  type: string;
};

export const postDeleteDocuments = async (params: any) => {
  const response = await axiosInstance.post(`/attachment/delete`, { params });
  console.log("delete params", params);
  return response.data;
};

export const postUploadDocument = async (data: FormData) => {
  const response = await axiosInstance.post(
    "/consignment/customer/add_attachment",
    data,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );
  return response.data;
};

const DocumentList = ({ data, id, type }: DocumentListType) => {
  const { showAlert } = useAlert();
  const [isShow, setIsShow] = useState(false);

  return (
    <View className="rounded-[10px] bg-white mt-4">
      <TouchableOpacity
        className="flex-row justify-between h-[52px] items-center px-5"
        activeOpacity={0.9}
        onPress={() => {
          setIsShow((prev) => !prev);
        }}
      >
        <Text className="text-base text-[#133E87] font-bold">Tài liệu</Text>
        <View className="flex-row items-center">
          <View style={{ transform: [{ rotate: isShow ? "90deg" : "0deg" }] }}>
            <ChevronRight stroke="#133E87" width={20} height={20} />
          </View>
        </View>
      </TouchableOpacity>
      {isShow && (
        <View className="px-2 pb-2">
          {data.map((document) => (
            <DocumentItem {...document} key={document.id} type={type} />
          ))}
        </View>
      )}
    </View>
  );
};

type AttachmentType = {
  id?: number;
  name: string;
  type: string;
  file_size?: number;
  url: string;
  isUploaded?: boolean;
  isSaved?: boolean;
};

export type DocumentType = {
  id: number;
  name: string;
  document_type: string;
  attachments: AttachmentType[];
  type: string;
};

const DocumentItem = ({
  id,
  name,
  document_type,
  attachments,
  type,
}: DocumentType) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isShow, setIsShow] = useState(false);
  const { showAlert } = useAlert();

  const [files, setFiles] = useState<AttachmentType[]>(
    (attachments || []).map((item) => ({ ...item, isSaved: true }))
  );

  console.log("files", files);
  const images =
    files?.filter(
      (item: any) => item.type?.startsWith("image") && !item.markAsDelete
    ) || [];
  const documents =
    files?.filter(
      (item: any) => !item.type?.startsWith("image") && !item.markAsDelete
    ) || [];

  console.log("documents", documents);
  console.log("images", images);

  const pickFile = async () => {
    try {
      const [a] = await pick();
      const { name, uri, type } = a;
      console.log('upload file', a)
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
        };
        setFiles((prev) => [...prev, fileData as AttachmentType]);
        console.log("fileData", fileData);
      }
    } catch (err: unknown) {
      // see error handling
    }
  };

  const createFormData = (files: any, type: string) => {
    const data = new FormData();
    data.append("documentId", id + "");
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
    setFiles((files) =>
      (files || []).map((file: any) => ({
        ...file,
        isUploaded: true,
      }))
    );
  };

  const uploadFile = (files: any) => {
    try {
      console.log("run upload file", files);
      const formData = createFormData(files, type);
      console.log("formData", formData);
      return postUploadDocument(formData);
    } catch (error) {
      console.log("upload file error", error);
    }
  };

  const onUpload = async () => {
    const filesToUpload = files.filter(
      (file) => !file.isSaved && !file.isUploaded
    );
    console.log('filesToUpload', filesToUpload)
    if (filesToUpload.length === 0) {
      showAlert({
        message: "Chưa có file để tải lên",
        type: AlertType.warning,
      });
      return;
    }
    try {
      setIsSubmitting(true);
      const res = await uploadFile(filesToUpload);
      console.log("upload res", res);
      if (res?.status === "SUCCESS") {
        showAlert({
          message: "Tải tài liệu thành công",
          type: AlertType.success,
        });
        updateUploadSuccessStatus();
      } else {
        showAlert({
          message: "Tải tài liệu thất bại",
          type: AlertType.danger,
        });
      }
    } catch (error) {
      console.log("upload error", error);
      showAlert({
        message: "Tải tài liệu thất bại",
        type: AlertType.danger,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const onDeleteImage = (deleteImage: AttachmentType) => {
    setFiles((files) => files.filter((file) => file.url !== deleteImage.url));
  };

  const onDeleteFile = (deleteFile: AttachmentType) => {
    setFiles((files) => files.filter((file) => file.url !== deleteFile.url));
  };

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
          <Text className="text-sm font-bold text-[#133E87] flex-1">
            {name}
          </Text>
          <View className="flex-row items-center justify-end ">
            <TouchableOpacity
              style={{
                transform: [{ rotate: isShow ? "90deg" : "0deg" }],
                marginLeft: 6,
              }}
              activeOpacity={0.8}
              onPress={() => setIsShow((prev) => !prev)}
            >
              <ChevronRight stroke="#133E87" width={20} height={20} />
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </View>
      {isShow && (
        <>
          <View className="px-2">
            <>
              {images.length > 0 && (
                <View className="mt-4">
                  <ImagePreview
                    images={images}
                    getImage={(imageData) => imageData?.url}
                    isDeleteAble={true}
                    isImageDeleteAble={(image) =>
                      !image.isSaved || image.isUploaded
                    }
                    onDelete={onDeleteImage}
                  />
                </View>
              )}
            </>
            <>
              {documents.length > 0 && (
                <View className="mt-4 w-full">
                  {documents.map((file: any) => (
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
                      {file && !file.isSaved && !file.isUploaded && (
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
          </View>

          <View className="flex-row justify-between mt-2">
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
                marginRight: 8,
                flex: 1,
              }}
              isDisabled={isSubmitting}
            />
            <MainButton
              title="Xác nhận"
              onPress={() => {
                onUpload();
              }}
              isLoading={isSubmitting}
              rippleColor="#ffd16f"
              style={{
                height: 36,
                borderRadius: 10,
                borderWidth: 1,
                borderColor: "white",
                backgroundColor: "#E89F02",
                flex: 1,
              }}
            />
          </View>
        </>
      )}
    </>
  );
};

export default DocumentList;
