import { AddressOptions } from "@/constants/Address";
import Icons from "@/constants/Icons";
import { AddressDataType, AddressType } from "@/interface";
import { router } from "expo-router";
import { View, Image, Text, TouchableOpacity } from "react-native";
import RadioButton from "react-native-animated-radio-button";

type AddressListItemPropsType = {
  address: AddressDataType;
  onEdit?: () => void;
  onSelect?: (address: AddressDataType) => void;
  selectedAdress?: AddressDataType;
};

const AddressListItem = ({
  address,
  onEdit,
  onSelect,
  selectedAdress,
}: AddressListItemPropsType) => {
  console.log("address", address);
  const Icon = AddressOptions[address.addressType]?.icon;
  const isSelected = selectedAdress?.id === address.id;
  return (
    <TouchableOpacity
      className="flex-row justify-between items-center w-full py-4"
      onPress={() => onSelect && onSelect(address)}
      activeOpacity={0.8}
    >
      <View className="h-full justify-start">
        <View className="w-8 h-8 justify-center items-center rounded-full bg-[#FAFAFA]">
          <Icon width={16} height={16} />
        </View>
      </View>

      <View className="flex-1 px-4">
        <View className="flex-row items-center">
          <Text className="text-[#3c3c72] font-semibold">{address.name}</Text>
          <Text className="text-[#A0A0AB] ml-2">{address.phone}</Text>
        </View>
        <View className="flex-row">
          <Text className="text-[#A0A0AB]">
            {[
              address?.addressInfo?.addressDetail,
              address.addressInfo?.wardName,
              address.addressInfo?.districtName,
              address.addressInfo?.provinceName,
            ]
              .filter(Boolean)
              .join(", ")}
          </Text>
        </View>
        {address.isDefault && (
          <View
            className="px-4 rounded-full h-[26px] inline-flex justify-center bg-[#F4F4F5] mt-1"
            style={{ alignSelf: "flex-start" }}
          >
            <Text className="text-[#A0A0AB]">Mặc định</Text>
          </View>
        )}
      </View>
      <View className="h-full">
        {onEdit && (
          <TouchableOpacity onPress={onEdit} className="">
            <Text className="text-[#F75F34] font-semibold">Sửa</Text>
          </TouchableOpacity>
        )}
        {onSelect && (
          <RadioButton
            style={{
              borderRadius: 999,
              borderWidth: 1,
              borderColor: isSelected ? "#F75F34" : "#E4E4E7",
              width: 20,
              height: 20,
            }}
            innerBackgroundColor="#F75F34"
            innerContainerStyle={{
              height: 14,
              width: 14,
              borderRadius: 7,
            }}
            isActive={isSelected}
            onPress={(isActive: boolean) => {
              onSelect(address);
            }}
          />
        )}
      </View>
    </TouchableOpacity>
  );
};

export default AddressListItem;
