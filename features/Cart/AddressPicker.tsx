import SearchInput from "@/components/SearchInput";
import { AddressDataType } from "@/interface";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { ScrollView } from "react-native-gesture-handler";
import AddressListItem from "../AddressBook/AddressListItem";
import MainButton from "@/components/buttons/MainButton";
import { router } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { debounce } from "@/utils";
import { SafeAreaView } from "react-native-safe-area-context";
import { AddressBook } from "@/components/SVGIcons";

type AddressPickerProps = {
  addressList: AddressDataType[];
  onSelect?: (address: AddressDataType) => void;
  selectedAdress?: AddressDataType;
  onAddNewAddress?: () => void;
};

const AddressPicker = ({
  addressList,
  onSelect,
  selectedAdress,
  onAddNewAddress,
}: AddressPickerProps) => {
  const [searchValue, setSearchValue] = useState("");
  const onChangeSearchValue = useCallback(
    debounce((newValue) => {
      setSearchValue(newValue);
    }, 300),
    []
  );

  const [selectedAddress, setSelectedAddress] = useState<
    AddressDataType | undefined
  >(selectedAdress);

  const filteredAddressList = addressList.filter((address) => {
    return (
      address.addressInfo?.provinceName
        ?.toLowerCase()
        .includes(searchValue.toLowerCase()) ||
      address.addressInfo?.districtName
        ?.toLowerCase()
        .includes(searchValue.toLowerCase()) ||
      address.addressInfo?.addressDetail
        ?.toLowerCase()
        .includes(searchValue.toLowerCase())
    );
  });

  console.log("selectedAddress", selectedAddress);

  return (
    <SafeAreaView className="flex-1 relative">
      <View className="flex-1 items-center ">
        <View className="px-6 border-b border-[#F4F4F5] w-full items-center">
          <Text className="font-bold text-xl py-4 color-[#18181B]">
            Địa chỉ
          </Text>
        </View>
        <View className="bg-[#FAFAFA] flex-1">
          <View className="py-2 px-6 bg-white w-full">
            <SearchInput onChange={onChangeSearchValue} />
          </View>
          <ScrollView className="py-2 px-6 flex-1 mt-2 bg-white">
            <View>
              <Text className="text-[#18181B] py-2 font-semibold">
                Địa chỉ đã lưu
              </Text>
            </View>
            {filteredAddressList && filteredAddressList.length > 0 ? (
              filteredAddressList.map((address) => (
                <AddressListItem
                  address={address}
                  key={address.id}
                  onSelect={(address) => setSelectedAddress(address)}
                  selectedAdress={selectedAddress}
                />
              ))
            ) : (
              <View className="flex-1 justify-center items-center">
                <AddressBook />
                <Text className="font-semibold text-lg text-[#18181B]">Sổ địa chỉ trống</Text>
                <Text className="text-[#A0A0AB]">Bạn chưa có địa chỉ nào</Text>
              </View>
            )}
          </ScrollView>
        </View>
        <View className="w-full py-4 px-6 z-10 relative ">
          <MainButton
            title="Thêm địa chỉ"
            onPress={() => {
              onAddNewAddress && onAddNewAddress();
            }}
            variant="secondary"
          />
        </View>
      </View>
      <View
        className="px-6 py-4  w-full bg-white shadow-md"
        style={styles.shadow}
      >
        <MainButton
          title="Chọn"
          onPress={() => {
            onSelect && selectedAddress && onSelect(selectedAddress);
          }}
        />
      </View>
    </SafeAreaView>
  );
};

export default AddressPicker;

const styles = StyleSheet.create({
  shadow: {
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.32,
    shadowRadius: 5.46,

    elevation: 9,
  },
});
