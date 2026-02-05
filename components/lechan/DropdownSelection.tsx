import React, { useRef, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  Modal,
  Dimensions,
  StyleSheet,
  TouchableWithoutFeedback,
} from "react-native";
import { Check2, ChevronDown } from "../SVGIcons";

type ItemType = { id: string | number; name: string };
type Props = {
  items: ItemType[];
  selectedItem?: { id: string | number; name: string };
  onSelect: (item: ItemType) => void;
  placeholder?: string;
  boxStyle?: any;
  itemStyle?: any;
  textStyle?: any;
  dropdownAlign?: "left" | "right"; // NEW PROP
};

const DropdownSelection: React.FC<Props> = ({
  items,
  selectedItem: selectedItemProp,
  onSelect,
  placeholder = "Chọn...",
  boxStyle,
  itemStyle,
  textStyle,
  dropdownAlign = "right", // DEFAULT TO LEFT
}) => {
  const [open, setOpen] = useState(false);
  const [boxY, setBoxY] = useState(0);
  const [boxHeight, setBoxHeight] = useState(0);
  const [boxX, setBoxX] = useState(0);
  const [boxWidth, setBoxWidth] = useState(0);

  const boxRef = useRef<View>(null);

  const windowHeight = Dimensions.get("window").height;
  const windowWidth = Dimensions.get("window").width;
  const [selectedItem, setSelectedItem] = useState(selectedItemProp);

  // Calculate dropdown max height so it doesn't overflow the screen
  const dropdownMaxHeight = Math.max(
    100,
    windowHeight - boxY - boxHeight - 24 // 24 for margin at bottom
  );

  const handleOpen = () => {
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

  return (
    <>
      <TouchableOpacity
        ref={boxRef}
        activeOpacity={0.8}
        style={[styles.box, boxStyle]}
        onPress={handleOpen}
      >
        <View className="flex-1">
          <Text style={styles.selectedText} ellipsizeMode="tail">
            {selectedItem?.name}
          </Text>
        </View>
        <ChevronDown />
      </TouchableOpacity>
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
            <FlatList
              data={items}
              keyExtractor={(item) => String(item.id)}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.item,
                    typeof itemStyle === "function"
                      ? itemStyle(item)
                      : itemStyle,
                  ]}
                  onPress={() => {
                    setOpen(false);
                    onSelect(item);
                    setSelectedItem(item);
                  }}
                >
                  <Text style={[styles.itemText, textStyle]}>{item.name}</Text>
                  {selectedItem?.id === item.id && <Check2 fill="green" />}
                </TouchableOpacity>
              )}
              nestedScrollEnabled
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
    height: 26,
    justifyContent: "space-between",
    paddingHorizontal: 6,
    paddingRight: 0,
    flexDirection: "row",
  },
  selectedText: {
    fontSize: 14,
    color: "#222",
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
});

export default DropdownSelection;
