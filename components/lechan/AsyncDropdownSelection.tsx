import React, { useRef, useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  Modal,
  Dimensions,
  StyleSheet,
  TouchableWithoutFeedback,
  TextInput,
  ActivityIndicator,
} from "react-native";
import { Check2, ChevronDown } from "../SVGIcons";
import { useAlert } from "@/hooks/useAlert";
import { AlertType } from "@/interface";

// ItemType is { id, name }
type ItemType = { id: string | number; name: string };
type FetchParams = {
  page_size: number;
  page_index: number;
  search_str?: string;
};
type FetchResult = {
  status: "SUCCESS" | "ERROR";
  data: { items: ItemType[]; has_more: boolean };
  hasMore: boolean;
  message?: string;
};
export type AsyncDropdownSelectionProps = {
  fetchItems: (params: FetchParams) => Promise<FetchResult>;
  apiParams?: any;
  selectedItem?: { id: string | number; name: string };
  onSelect: (item: ItemType) => void;
  placeholder?: string;
  boxStyle?: any;
  itemStyle?: any;
  dropdownAlign?: "left" | "right";
  pageSize?: number;
  disabled?: boolean;
  error?: string;
};

const AsyncDropdownSelection: React.FC<AsyncDropdownSelectionProps> = ({
  fetchItems,
  apiParams,
  selectedItem: selectedItemProp,
  onSelect,
  placeholder = "Chọn...",
  boxStyle,
  itemStyle,
  dropdownAlign = "right",
  pageSize = 20,
  disabled = false,
  error,
}) => {
  const [open, setOpen] = useState(false);
  const [boxY, setBoxY] = useState(0);
  const [boxHeight, setBoxHeight] = useState(0);
  const [boxX, setBoxX] = useState(0);
  const [boxWidth, setBoxWidth] = useState(0);
  const [items, setItems] = useState<ItemType[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [searchTimeout, setSearchTimeout] = useState<NodeJS.Timeout | null>(
    null
  );

  const boxRef = useRef<View>(null);
  const windowHeight = Dimensions.get("window").height;
  const windowWidth = Dimensions.get("window").width;
  const [selectedItem, setSelectedItem] = useState(selectedItemProp);

  // Calculate dropdown max height so it doesn't overflow the screen
  const dropdownMaxHeight = Math.max(
    160,
    windowHeight - boxY - boxHeight - 24 // 24 for margin at bottom
  );

  // Calculate dropdown position
  const dropdownPositionStyle =
    dropdownAlign === "right"
      ? {
          right: Math.max(16, windowWidth - (boxX + boxWidth)),
          minWidth: "60%",
        }
      : {
          left: Math.max(16, boxX),
          minWidth: "60%",
        };
  const handleOpen = () => {
    if (disabled) return;
    if (boxRef.current) {
      boxRef.current.measureInWindow((x, y, width, height) => {
        setBoxY(y);
        setBoxHeight(height);
        setBoxX(x);
        setBoxWidth(width);
        setOpen(true);
      });
    } else {
      setOpen(true);
    }
  };

  const { showAlert } = useAlert();

  // Fetch items
  const loadItems = async (reset = false, searchTerm = search) => {
    if (loading) return;
    setLoading(true);
    try {
      const nextPage = reset ? 1 : page;
      const result = await fetchItems({
        page_size: pageSize,
        page_index: nextPage,
        search_str: searchTerm,
        ...apiParams,
      });
      if (result?.status === "SUCCESS" || result?.result?.status === "SUCCESS")
        setItems(
          reset
            ? result.data?.items || result?.result?.data?.items
            : [
                ...items,
                ...(result?.data?.items || result?.result?.data?.items),
              ]
        );
      else if (result?.status === "ERROR") {
        showAlert({
          message: result?.message || "Lấy dữ liệu không thành công",
          type: AlertType.danger,
        });
      }
      setHasMore(result?.data?.has_more);
      setPage(nextPage + 1);
    } catch (e) {
      console.log('get selection item error', e)
      // handle error
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) {
      setPage(1);
      setHasMore(true);
      setItems([]);
      loadItems(true, search);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  useEffect(() => {
    loadItems(true, search);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (searchTimeout) clearTimeout(searchTimeout);
    setSearchTimeout(
      setTimeout(() => {
        setSearch(searchInput);
      }, 400)
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  const handleEndReached = () => {
    if (hasMore && !loading) {
      loadItems();
    }
  };

  return (
    <>
      <TouchableOpacity
        ref={boxRef}
        activeOpacity={disabled ? 1 : 0.8}
        style={[styles.box, boxStyle, disabled && styles.disabledBox]}
        onPress={handleOpen}
        disabled={disabled}
      >
        <View style={{ flex: 1 }}>
          <Text
            style={[styles.selectedText, disabled && styles.disabledText]}
            ellipsizeMode="tail"
          >
            {selectedItem?.name}
          </Text>
        </View>
        <ChevronDown />
      </TouchableOpacity>
      {error ? (
        <Text
          style={{ color: "red", fontSize: 12, marginTop: 2, marginLeft: 2 }}
        >
          {error}
        </Text>
      ) : null}
      <Modal visible={open} transparent animationType="fade">
        <View style={{ flex: 1, position: "relative" }}>
          <TouchableWithoutFeedback onPress={() => setOpen(false)}>
            <View style={styles.overlay} />
          </TouchableWithoutFeedback>
          <View
            style={[
              styles.dropdown,
              {
                top: boxY + boxHeight,
                maxHeight: dropdownMaxHeight,
                ...(dropdownPositionStyle as any),
              },
            ]}
          >
            <View className="p-2 pb-1">
              <TextInput
                style={styles.searchInput}
                placeholder="Tìm kiếm..."
                placeholderTextColor="#aaa"
                value={searchInput}
                onChangeText={setSearchInput}
              />
            </View>
            <FlatList
              data={items}
              keyExtractor={(item) => String(item.id)}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[styles.item, itemStyle]}
                  onPress={() => {
                    setOpen(false);
                    setSelectedItem(item);
                    onSelect(item);
                  }}
                >
                  <Text style={styles.itemText}>{item.name}</Text>
                  {selectedItem?.id === item.id && <Check2 fill="green" />}
                </TouchableOpacity>
              )}
              onEndReached={handleEndReached}
              onEndReachedThreshold={0.2}
              ListFooterComponent={
                loading ? (
                  <View className="justify-center h-10">
                    <ActivityIndicator size="small" />
                  </View>
                ) : null
              }
              nestedScrollEnabled
              keyboardShouldPersistTaps="handled"
              ListEmptyComponent={
                !loading ? (
                  <View style={{ padding: 16, alignItems: "center" }}>
                    <Text style={{ color: "#888" }}>Không có kết quả</Text>
                  </View>
                ) : null
              }
            />
          </View>
        </View>
      </Modal>
    </>
  );
};

import { Controller, Control } from "react-hook-form";
export interface AsyncDropdownSelectionFieldProps
  extends AsyncDropdownSelectionProps {
  name: string;
  control: Control<any>;
  rules?: any;
}

export const AsyncDropdownSelectionField: React.FC<
  AsyncDropdownSelectionFieldProps
> = ({ name, control, onSelect: onSelectProp, rules, ...selectProps }) => {
  return (
    <Controller
      control={control}
      name={name}
      rules={rules}
      render={({ field: { onChange, value }, fieldState: { error } }) => (
        <AsyncDropdownSelection
          selectedItem={value}
          onSelect={(val) => {
            onChange(val);
            onSelectProp?.(val);
          }}
          error={error?.message}
          {...selectProps}
        />
      )}
    />
  );
};

const styles = StyleSheet.create({
  box: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    backgroundColor: "#fff",
    height: 26,
    justifyContent: "space-between",
    paddingHorizontal: 6,
    paddingRight: 0,
    flexDirection: "row",
  },
  disabledBox: {
    backgroundColor: "#e5e7eb",
  },
  selectedText: {
    fontSize: 14,
    color: "#222",
  },
  disabledText: {
    color: "#999",
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.15)",
  },
  dropdown: {
    position: "absolute",
    backgroundColor: "#fff",
    borderRadius: 8,
    elevation: 8,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    zIndex: 1000,
    maxWidth: "80%",
  },
  item: {
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  itemText: {
    fontSize: 14,
    color: "#222",
  },
  searchInput: {
    padding: 6,
    paddingLeft: 8,
    paddingRight: 8,
    fontSize: 14,
    marginBottom: 4,
    color: "black",
    borderWidth: 1,
    borderColor: "#eee",
    borderRadius: 8,
  },
});

export default AsyncDropdownSelection;
