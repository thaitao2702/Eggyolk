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

import { useAlert } from "@/hooks/useAlert";
import { AlertType } from "@/interface";
import axiosInstance from "@/lib/api";
import ImagePreview from "@/components/lechan/ImagesPreview";
import { BASE_URL } from "@/constants/Lechan";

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

type ImageType = {
  id: number;
  name: string;
  status: string;
  url: string;
  create_date: string;
};

type DocumentListProps = {
  data: { [key: string]: PlanStepImageType };
};

const PlanImages = ({ data }: DocumentListProps) => {
  const [isShowList, setIsShowList] = useState(false);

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
            <Text className="font-bold text-lg text-[#133E87] ">Hình ảnh</Text>
            <View className="flex-row items-center">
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

          {isShowList && Object.keys(data)?.length > 0 && (
            <ScrollView
              className="flex-1 p-2.5 "
              showsVerticalScrollIndicator={false}
            >
              {Object.entries(data).map(([key, value], index) => (
                <PlanImage key={key} data={value} />
              ))}
            </ScrollView>
          )}
        </View>
      </View>
    </>
  );
};
export default PlanImages;

type PlanImageProps = {
  data: PlanStepImageType;
};

type PlanStepImageType = { label: string; images: ImageType[] };

const PlanImage = ({ data }: PlanImageProps) => {
  const [isShowList, setIsShowList] = useState(false);
  const { label, images } = data;
  return (
    <View className='mb-2'>
      <TouchableOpacity
        className="h-[52px] flex-row justify-between items-center px-2.5 border-[2px] border-white rounded-2xl bg-white"
        activeOpacity={0.8}
        onPress={() => setIsShowList((prev) => !prev)}
      >
        <Text className="font-bold text-[#133E87] ">{label}</Text>
        <View className="flex-row items-center">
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
      {isShowList && (
        <ImagePreview
          images={images}
          getImage={(imageData) => BASE_URL + imageData?.url}
          isDeleteAble={false}
          isImageDeleteAble={() => true}
        />
      )}
    </View>
  );
};
