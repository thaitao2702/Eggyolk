import Loading from "@/components/Loading";
import ModalComponent from "@/components/Modal";
import RadioButton from "@/components/RadioButton";
import { Check } from "@/components/SVGIcons";
import SearchInput from "@/components/SearchInput";
import BackButton from "@/components/buttons/BackButton";
import Icons from "@/constants/Icons";
import { debounce } from "@/utils";
import AntDesign from "@expo/vector-icons/AntDesign";
import axios from "axios";
import { useCallback, useEffect, useState } from "react";
import { useController } from "react-hook-form";
import {
  TextInput,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Image,
  ActivityIndicator,
} from "react-native";

type AddressSelectProps = {
  isVisible: boolean;
  onClose: (selectedData: SelectedDataType) => void;
  selectedAddress?: SelectedDataType;
};

type Entity = {
  name: string;
  id?: string;
  code?: string;
};

type DistrictType = Entity;
type ProvinceType = Entity;
type WardType = Entity;

type SelectedDataType = {
  district?: DistrictType;
  province?: ProvinceType;
  ward?: WardType;
};

const mockProvinceData = [
  { name: "Hà Nội", id: "01", code: "01" },
  { name: "TP.HCM", id: "02", code: "02" },
];
const mockDistrictData = [
  { name: "Quận Thanh Xuân", id: "01", code: "01" },
  { name: "Quận Hai Bà Trưng", id: "02", code: "02" },
];
const mockWardData = [
  { name: "đường Nguyễn Trãi", id: "01", code: "01" },
  { name: "đường Láng", id: "02", code: "02" },
];

enum AddressType {
  Province = 1,
  District = 2,
  Ward = 3,
}

const AddressSelect = ({
  isVisible,
  onClose: onCloseProp,
  selectedAddress,
}: AddressSelectProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const [data, setData] = useState<(ProvinceType | DistrictType)[]>([]);
  const [selectedData, setSelectedData] = useState<
    SelectedDataType | undefined
  >(selectedAddress);
  const [provinceData, setProvinceData] = useState<ProvinceType[]>([]);
  const [currentDataType, setCurrentDataType] = useState<AddressType>(
    selectedAddress?.ward?.code
      ? AddressType.Ward
      : selectedAddress?.district?.code
      ? AddressType.District
      : AddressType.Province
  );

  const [searchValue, setSearchValue] = useState("");
  const filteredData = searchValue
    ? data.filter((item) =>
        (item.name || "").toLowerCase().includes(searchValue.toLowerCase())
      )
    : data;

  const onChangeSearchValue = useCallback(
    debounce((newValue) => {
      setSearchValue(newValue);
    }, 300),
    []
  );

  const fetchProvince = () => {
    fetchData("https://tc.bnw.ventures/map/city", (data) => {
      setProvinceData(data);
    });
  };

  const fetchDistrict = (provinceId?: string) => {
    fetchData("https://tc.bnw.ventures/map/city/" + provinceId);
  };

  const fetchWard = (districtId?: string) => {
    fetchData("https://tc.bnw.ventures/map/district/" + districtId);
  };

  const onSelectData = (data: any) => {
    if (currentDataType === AddressType.Province) {
      setSelectedData({
        province: data,
      });
      fetchDistrict(data.code);
      setCurrentDataType(AddressType.District);
    } else if (currentDataType === AddressType.District) {
      setSelectedData((prev) => ({ ...prev, district: data }));
      fetchWard(data.code);
      setCurrentDataType(AddressType.Ward);
    } else setSelectedData((prev) => ({ ...prev, ward: data }));
    setSearchValue("");
  };

  const fetchData = (
    url: string,
    onSuccess?: (data: any) => void,
    data?: { [key: string]: any }
  ) => {
    setIsLoading(true);
    axios
      .get(url, {
        headers: { "Cache-Control": "no-store" },
      })
      .then((response) => {
        setData(response.data?.result?.data || []);
        onSuccess && onSuccess(response.data?.result?.data);
      })
      .catch((error) => {
        console.log("errror");
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  const onResetData = () => {
    setSelectedData({});
    setCurrentDataType(AddressType.Province);
    setData(provinceData);
  };

  const onClose = () => {
    setSearchValue("");
    setCurrentDataType(AddressType.Province);
    onCloseProp && onCloseProp(selectedData as SelectedDataType);
  };

  useEffect(() => {
    if (!isVisible) return;
    setIsLoading(true);

    if (currentDataType === AddressType.Province) fetchProvince();
    if (currentDataType === AddressType.District)
      fetchDistrict(selectedData?.province?.code);
    if (currentDataType === AddressType.Ward)
      fetchWard(selectedData?.district?.code);
  }, [isVisible]);

  return (
    <>
      <ModalComponent
        isVisible={isVisible}
        onClose={onClose}
        styles={{ closeBtn: { height: 68 } }}
      >
        <TouchableOpacity
          activeOpacity={1}
          onPress={() => {}}
          className="flex-1"
        >
          <View className="flex-1 bg-[#FAFAFA] rounded-t-[18px]">
            <View className="flex-row  items-center justify-center p-4  pr-12 border-b border-[#fafafa] bg-white">
              <SearchInput
                initialQuery={searchValue}
                onChange={onChangeSearchValue}
                styles={{ container: { height: 40, shadowColor: "white" } }}
              />
            </View>
            {selectedData && selectedData.province && (
              <View className="px-6 bg-white">
                <View className="flex-row justify-between items-center py-4 bg-white">
                  <Text className="text-sm text-[#18181B] font-semibold">
                    Khu vực đã chọn
                  </Text>
                  <TouchableOpacity onPress={onResetData}>
                    <Text className="text-[#F75F34] text-xs font-semibold">
                      Thiết lập lại
                    </Text>
                  </TouchableOpacity>
                </View>
                <View className="bg-white">
                  <View className="flex-row items-center px-4 py-2 rounded-lg h-[44px]">
                    <View className="w-4">
                      <View className="absolute top-0 left-[7px] w-[1px] h-10 bg-[#F75F34]" />
                      <Check />
                    </View>
                    <Text className="ml-4">{selectedData.province.name}</Text>
                  </View>

                  {!selectedData.district ? (
                    <View
                      className="flex-row items-center px-4 py-2 rounded-lg h-[44px]"
                      style={{
                        backgroundColor:
                          currentDataType === AddressType.District
                            ? "#FFF6F4"
                            : "transparent",
                      }}
                    >
                      <RadioButton isSelected={true} />
                      <Text className="text-[#F75F34] ml-4">
                        Chọn Quận/Huyện
                      </Text>
                    </View>
                  ) : (
                    <View className="flex-row items-center px-4 py-2 rounded-lg h-[44px]">
                      <View className="w-4">
                        <View className="absolute -top-2 left-[7px] w-[1px] h-[44px] bg-[#F75F34]" />
                        <Check />
                      </View>
                      <Text className="ml-4">{selectedData.district.name}</Text>
                    </View>
                  )}
                  {currentDataType === AddressType.Ward ? (
                    !selectedData.ward ? (
                      <View
                        className="flex-row items-center px-4 py-2 rounded-lg h-[44px]"
                        style={{
                          backgroundColor:
                            currentDataType === AddressType.Ward
                              ? "#FFF6F4"
                              : "transparent",
                        }}
                      >
                        <RadioButton isSelected={true} />
                        <Text className="text-[#F75F34] ml-4">
                          Chọn Phường/Xã
                        </Text>
                      </View>
                    ) : (
                      <View className="flex-row items-center px-4 py-2 rounded-lg h-[44px]">
                        <View className="w-4">
                          <View className="absolute -top-2 left-[7px] w-[1px] h-[22px] bg-[#F75F34]" />
                          <Check />
                        </View>
                        <Text className="ml-4">{selectedData.ward.name}</Text>
                      </View>
                    )
                  ) : null}
                </View>
              </View>
            )}
            <View className="px-6 bg-white flex-1 mt-2">
              <Text className="text-[#18181B] py-4 text-sm font-semibold">
                {currentDataType === AddressType.District
                  ? "Quận/Huyện"
                  : currentDataType === AddressType.Province
                  ? "Tỉnh/Thành phố"
                  : "Phường/Xã"}
              </Text>
              <ScrollView
                className="flex-1 relative"
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ flex: 1 }}
              >
                {isLoading ? (
                  <View className="w-full h-full flex justify-center">
                    <ActivityIndicator
                      size={"large"}
                      color="#f18412"
                      className="z-10"
                    />
                  </View>
                ) : filteredData && filteredData.length > 0 ? (
                  filteredData.map((item: any, index) => (
                    <TouchableOpacity
                      activeOpacity={0.8}
                      key={item.name}
                      className="py-3"
                      style={{
                        borderBottomWidth: index === data.length - 1 ? 0 : 1,
                        borderColor: "#EAECF0",
                      }}
                      onPress={() => {
                        onSelectData(item);
                      }}
                    >
                      <Text className="text-sm text-[#101828]">
                        {item.name}
                      </Text>
                    </TouchableOpacity>
                  ))
                ) : (
                  <Text>Không có kết quả phù hợp</Text>
                )}
              </ScrollView>
            </View>
          </View>
        </TouchableOpacity>
      </ModalComponent>
    </>
  );
};

export default AddressSelect;
