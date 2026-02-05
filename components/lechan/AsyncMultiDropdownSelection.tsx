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
type ItemType = { id: string | number; name?: string; [key: string]: any };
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
export type AsyncMultiDropdownSelectionProps = {
  fetchItems: (params: FetchParams) => Promise<FetchResult>;
  selectedItems?: ItemType[];
  onSelect: (items: ItemType[]) => void;
  placeholder?: string;
  boxStyle?: any;
  itemStyle?: any;
  dropdownAlign?: "left" | "right";
  pageSize?: number;
  disabled?: boolean;
  error?: string;
};

const AsyncMultiDropdownSelection: React.FC<
  AsyncMultiDropdownSelectionProps
> = ({
  fetchItems,
  selectedItems: selectedItemsProp = [],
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
  const [selectedItems, setSelectedItems] =
    useState<ItemType[]>(selectedItemsProp);
  // For display: always have name if possible
  const [displaySelectedItems, setDisplaySelectedItems] =
    useState<ItemType[]>(selectedItemsProp);
  // After fetching items or selectedItems change, build displaySelectedItems
  useEffect(() => {
    // For each selectedItem, if name is missing, try to find in items
    const display = (selectedItems as ItemType[]).map((sel) => {
      if (sel.name) return sel;
      const found = items.find((i) => i.id === sel.id);
      if (found) return { ...sel, name: found.name };
      return sel;
    });
    setDisplaySelectedItems(display);
  }, [selectedItems, items]);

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
      });
      if (result?.status === "SUCCESS") {
        setItems(
          reset ? result.data?.items : [...items, ...result?.data?.items]
        );
        if (reset) {
          const items = result.data?.items;
          setSelectedItems((prev) =>
            prev.map((item) => ({
              ...item,
              ...items.find((i) => i.id === item.id),
            }))
          );
        }
      } else if (result?.status === "ERROR") {
        showAlert({
          message: result?.message || "Lấy dữ liệu không thành công",
          type: AlertType.danger,
        });
      }
      setHasMore(result?.data?.has_more);
      setPage(nextPage + 1);
    } catch (e) {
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

  const toggleSelect = (item: ItemType) => {
    let newSelected: ItemType[];
    if (selectedItems.some((i) => i.id === item.id)) {
      newSelected = selectedItems.filter((i) => i.id !== item.id);
    } else {
      newSelected = [...selectedItems, item];
    }
    setSelectedItems(newSelected);
    onSelect(newSelected);
  };

  return (
    <>
      <TouchableOpacity
        ref={boxRef}
        activeOpacity={disabled ? 1 : 0.8}
        style={[
          styles.box,
          boxStyle,
          disabled && styles.disabledBox,
          displaySelectedItems.length > 0 && styles.boxWithItems,
        ]}
        onPress={handleOpen}
        disabled={disabled}
      >
        <View style={{ flex: 1 }}>
          {displaySelectedItems.length > 0 ? (
            <View style={styles.selectedItemsContainer}>
              {displaySelectedItems.map((item, index) => (
                <View key={`${item.id}-${index}`} style={styles.selectedChip}>
                  <Text
                    style={[
                      styles.selectedChipText,
                      disabled && styles.disabledText,
                    ]}
                  >
                    {item.name || String(item.id)}
                  </Text>
                </View>
              ))}
            </View>
          ) : (
            <Text
              style={[styles.selectedText, disabled && styles.disabledText]}
            >
              {placeholder}
            </Text>
          )}
        </View>
        <View style={styles.chevronContainer}>
          <ChevronDown />
        </View>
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
            <View style={{ padding: 8, paddingBottom: 4 }}>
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
              renderItem={({ item }) => {
                const isSelected = selectedItems.some((i) => i.id === item.id);
                return (
                  <TouchableOpacity
                    style={[styles.item, itemStyle]}
                    onPress={() => toggleSelect(item)}
                  >
                    <Text style={styles.itemText}>{item.name}</Text>
                    {isSelected && <Check2 fill="green" />}
                  </TouchableOpacity>
                );
              }}
              onEndReached={handleEndReached}
              onEndReachedThreshold={0.2}
              ListFooterComponent={
                loading ? (
                  <View style={{ justifyContent: "center", height: 40 }}>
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

const styles = StyleSheet.create({
  box: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    backgroundColor: "#fff",
    minHeight: 26,
    justifyContent: "space-between",
    paddingHorizontal: 6,
    paddingRight: 0,
    flexDirection: "row",
    alignItems: "flex-start",
  },
  boxWithItems: {
    paddingVertical: 4,
  },
  disabledBox: {
    backgroundColor: "#e5e7eb",
  },
  selectedItemsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 4,
  },
  selectedChip: {
    backgroundColor: "#e3f2fd",
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginVertical: 1,
  },
  selectedChipText: {
    fontSize: 12,
    color: "#1976d2",
    fontWeight: "500",
  },
  chevronContainer: {
    justifyContent: "center",
    alignItems: "center",
    paddingLeft: 4,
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

import { Controller, Control } from "react-hook-form";
export interface AsyncMultiDropdownSelectionFieldProps
  extends AsyncMultiDropdownSelectionProps {
  name: string;
  control: Control<any>;
}

export const AsyncMultiDropdownSelectionField: React.FC<
  AsyncMultiDropdownSelectionFieldProps
> = ({ name, control, onSelect: onSelectProp, ...selectProps }) => {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, value }, fieldState: { error } }) => (
        <AsyncMultiDropdownSelection
          selectedItems={value || []}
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

export default AsyncMultiDropdownSelection;
