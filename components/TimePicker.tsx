import React, { useState, useRef, useEffect, useLayoutEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  StyleSheet,
  FlatList,
  Dimensions,
  Animated,
  ScrollView,
} from "react-native";
import MainButton from "./buttons/MainButton";
import { convertToDate, convertToSelectedDayTime } from "@/utils";

const ITEM_HEIGHT = 34; // Define a constant height for each item
const MAX_SCALE = 1.5; // Maximum scale for the selected item

function generateTimeSlots() {
  const timeSlots = [];
  const startHour = 8; // 8 AM
  const endHour = 22; // 10 PM

  for (let hour = startHour; hour <= endHour; hour++) {
    for (let minutes = 0; minutes < 60; minutes += 30) {
      const formattedTime = `${hour.toString().padStart(2, "0")}:${
        minutes === 0 ? "00" : minutes
      }`;
      timeSlots.push(formattedTime);
    }
  }

  return timeSlots;
}

type DatePickerComponentProps = {
  onConfirm: (date: Date) => void;
  selectedDate?: Date;
};

const DatePickerComponent = ({
  onConfirm,
  selectedDate: selectedDateProp,
}: DatePickerComponentProps) => {
  const [selectedDate, setSelectedDate] = useState(() =>
    selectedDateProp
      ? convertToSelectedDayTime(selectedDateProp).date
      : "Hôm nay"
  );
  const [selectedTime, setSelectedTime] = useState(() =>
    selectedDateProp ? convertToSelectedDayTime(selectedDateProp).time : "08:00"
  );
  const [showDatePicker, setShowDatePicker] = useState(false);
  const scrollYDayList = useRef(new Animated.Value(0)).current;
  const scrollYHourList = useRef(new Animated.Value(0)).current;

  const dayListRef = useRef(null);
  const timeListRef = useRef(null);

  const days = ["Hôm nay", "Ngày mai"];

  const timeSlots = generateTimeSlots();

  // Update the selected item when scrolling stops
  const onMomentumScrollEnd = (
    event,
    setSelectedItem,
    data,
    isTime = false
  ) => {
    const offsetY = event.nativeEvent.contentOffset.y;
    const selectedIndex = Math.round(offsetY / ITEM_HEIGHT);
    const clampedIndex = Math.min(Math.max(selectedIndex, 0), data.length - 1); // Ensure selectedIndex stays in bounds
    if (isTime) {
      setSelectedItem(data[clampedIndex]);
    } else {
      setSelectedItem(data[clampedIndex]);
    }
  };

  useLayoutEffect(() => {
    const dayIndex = days.indexOf(selectedDate);
    const timeIndex = timeSlots.indexOf(selectedTime);
    if (dayListRef.current) {
      dayListRef.current.scrollToOffset({ offset: dayIndex * ITEM_HEIGHT, animated: false });
    }

    if (timeListRef.current) {
      timeListRef.current.scrollToOffset({ offset: timeIndex * ITEM_HEIGHT, animated: false });
    }
  }, [selectedDate, selectedTime]);

  // Function to scale items based on scroll position

  return (
    <View style={styles.modalContainer}>
      <View style={styles.pickerContainer}>
        <View className="flex-1  justify-center">
          <View style={styles.scrollableColumns}>
            {/* Day Picker */}
            <View
              className="absolute w-full top-2.5 left-0 rounded-lg"
              style={{ height: ITEM_HEIGHT, backgroundColor: "#FAFAFA" }}
            />
            <Animated.FlatList
              ref={dayListRef}
              data={days}
              keyExtractor={(item) => item}
              renderItem={({ item, index }) => (
                <TouchableOpacity activeOpacity={1}>
                  <DayItem item={item} index={index} scrollY={scrollYDayList} />
                </TouchableOpacity>
              )}
              style={styles.column}
              showsVerticalScrollIndicator={false}
              snapToInterval={ITEM_HEIGHT}
              decelerationRate="fast"
              onMomentumScrollEnd={(e) =>
                onMomentumScrollEnd(e, setSelectedDate, days)
              }
              getItemLayout={(data, index) => ({
                length: ITEM_HEIGHT,
                offset: ITEM_HEIGHT * index,
                index,
              })}
              onScroll={Animated.event(
                [{ nativeEvent: { contentOffset: { y: scrollYDayList } } }],
                { useNativeDriver: true }
              )}
              contentContainerStyle={{ paddingBottom: ITEM_HEIGHT * 2 }} // Added padding for bottom space
            />

            {/* Time Picker */}
            <Animated.FlatList
              ref={timeListRef}
              data={timeSlots}
              keyExtractor={(item) => item}
              renderItem={({ item, index }) => (
                <TouchableOpacity activeOpacity={1}>
                  <TimeItem
                    item={item}
                    index={index}
                    scrollY={scrollYHourList}
                  />
                </TouchableOpacity>
              )}
              style={styles.column}
              showsVerticalScrollIndicator={false}
              snapToInterval={ITEM_HEIGHT}
              decelerationRate="fast"
              onMomentumScrollEnd={(e) =>
                onMomentumScrollEnd(e, setSelectedTime, timeSlots, true)
              }
              getItemLayout={(data, index) => ({
                length: ITEM_HEIGHT,
                offset: ITEM_HEIGHT * index,
                index,
              })}
              onScroll={Animated.event(
                [{ nativeEvent: { contentOffset: { y: scrollYHourList } } }],
                { useNativeDriver: true }
              )}
              contentContainerStyle={{ paddingBottom: ITEM_HEIGHT * 2 }} // Added padding for bottom space
            />
          </View>
        </View>

        {/* Confirm Button */}
        <View className="w-full py-6 pb-8">
          <MainButton
            onPress={() => onConfirm(convertToDate(selectedDate, selectedTime))}
            title="Chọn"
          />
        </View>
      </View>
    </View>
  );
};

const { width } = Dimensions.get("window");
const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  selectButton: {
    padding: 15,
    backgroundColor: "#ff5722",
    borderRadius: 5,
  },
  selectButtonText: {
    color: "white",
    fontWeight: "bold",
  },
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    flexDirection: "row",
  },
  pickerContainer: {
    flex: 1,
    backgroundColor: "white",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 15,
  },
  scrollableColumns: {
    position: "relative",
    flexDirection: "row",
    justifyContent: "space-between",
    width: width * 0.8,
    height: ITEM_HEIGHT * 3,
  },
  column: {
    width: width * 0.35,
    padding: 10,
    height: ITEM_HEIGHT * 3,
  },
  itemContainer: {
    height: ITEM_HEIGHT,
    justifyContent: "center",
    alignItems: "center",
  },
  itemText: {
    fontSize: 16,
    color: "#333333",
  },
  selectedItemText: {
    fontWeight: "bold",
    color: "black",
  },
  confirmButton: {
    backgroundColor: "#ff5722",
    padding: 10,
    borderRadius: 5,
    width: "100%",
    alignItems: "center",
  },
  confirmButtonText: {
    color: "white",
    fontWeight: "bold",
  },
});

export default DatePickerComponent;

const TimeItem = ({ item, index, scrollY }) => {
  const scale = scrollY.interpolate({
    inputRange: [
      (index - 1) * ITEM_HEIGHT,
      index * ITEM_HEIGHT,
      (index + 1) * ITEM_HEIGHT,
    ],
    outputRange: [1, MAX_SCALE, 1],
    extrapolate: "clamp",
  });

  const opacity = scrollY.interpolate({
    inputRange: [
      (index - 2) * ITEM_HEIGHT,
      (index - 1) * ITEM_HEIGHT,
      index * ITEM_HEIGHT,
      (index + 1) * ITEM_HEIGHT,
    ],
    outputRange: [0.2, 0.4, 1, 0.8],
    extrapolate: "clamp",
  });

  const translateX = scrollY.interpolate({
    inputRange: [
      (index - 2) * ITEM_HEIGHT,
      (index - 1) * ITEM_HEIGHT,
      index * ITEM_HEIGHT,
      (index + 1) * ITEM_HEIGHT,
    ],
    outputRange: [-10, -5, 5, 10],
    extrapolate: "clamp",
  });

  return (
    <Animated.View style={{ transform: [{ scale }, { translateX }], opacity }}>
      <View style={styles.itemContainer}>
        <Text
          style={[
            styles.itemText,
            //selectedTime === item && styles.selectedItemText,
          ]}
        >
          {item}
        </Text>
      </View>
    </Animated.View>
  );
};

const DayItem = ({ item, index, scrollY }) => {
  const scale = scrollY.interpolate({
    inputRange: [
      (index - 1) * ITEM_HEIGHT,
      index * ITEM_HEIGHT,
      (index + 1) * ITEM_HEIGHT,
    ],
    outputRange: [1, MAX_SCALE, 1],
    extrapolate: "clamp",
  });

  const opacity = scrollY.interpolate({
    inputRange: [
      (index - 2) * ITEM_HEIGHT,
      (index - 1) * ITEM_HEIGHT,
      index * ITEM_HEIGHT,
      (index + 1) * ITEM_HEIGHT,
    ],
    outputRange: [0.2, 0.4, 1, 0.8],
    extrapolate: "clamp",
  });

  const translateX = scrollY.interpolate({
    inputRange: [
      (index - 2) * ITEM_HEIGHT,
      (index - 1) * ITEM_HEIGHT,
      index * ITEM_HEIGHT,
      (index + 1) * ITEM_HEIGHT,
    ],
    outputRange: [10, 5, -5, -10],
    extrapolate: "clamp",
  });

  return (
    <TouchableOpacity activeOpacity={1}>
      <Animated.View
        style={{ transform: [{ scale }, { translateX }], opacity }}
      >
        <View style={styles.itemContainer}>
          <Text
            style={[
              styles.itemText,
              //selectedDate === item.label && styles.selectedItemText,
            ]}
          >
            {item}
          </Text>
        </View>
      </Animated.View>
    </TouchableOpacity>
  );
};
