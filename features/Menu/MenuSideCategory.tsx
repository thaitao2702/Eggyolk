import {
  Coffee,
  CoffeeMachine,
  CoffeeVietNam,
  ColdBrew,
  Combo,
  CraftCoffee,
  Egg,
  EggyolkSignature,
  HotTea,
  Merchandise,
  NewCombo,
  SummerDrink,
} from "@/components/SVGIcons";
import { ProductListType, ProductsByCategoryType } from "@/interface";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  TouchableOpacity,
  View,
  Text,
  Image,
  ScrollView,
  useWindowDimensions,
} from "react-native";
import Animated, {
  createAnimatedPropAdapter,
  interpolateColor,
  processColor,
  useAnimatedProps,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

type MenuSideCategoryProps = {
  productList: ProductListType;
  setCurrentCategoryKey: (prop: { index: number }) => void;
  currentSection: number;
};

const TabHeight = 125;

const MenuSideCategory = ({
  productList,
  setCurrentCategoryKey,
  currentSection: currentSectionProp,
}: MenuSideCategoryProps) => {
  const scrollViewRef = useRef(null);
  const section1Ref = useRef(null);
  const section2Ref = useRef(null);
  const section3Ref = useRef(null);
  const section4Ref = useRef(null);
  const section5Ref = useRef(null);
  const section6Ref = useRef(null);
  const section7Ref = useRef(null);
  const section8Ref = useRef(null);
  const section9Ref = useRef(null);
  const section10Ref = useRef(null);
  const section11Ref = useRef(null);
  const refArr = [
    section1Ref,
    section2Ref,
    section3Ref,
    section4Ref,
    section5Ref,
    section6Ref,
    section7Ref,
    section8Ref,
    section9Ref,
    section10Ref,
    section11Ref,
  ];
  const [currentSection, setCurrentSection] = useState(currentSectionProp);

  const [scrollViewToTop, setScrollViewToTop] = useState(0);
  const [scrollCtnHeight, setScrollCtnHeight] = useState(0);

  const [scrollViewX, setScrollViewX] = useState(0);

  const [scrollCtnWidth, setScrollCtnWidth] = useState(0);

  const windowWidth = useWindowDimensions().width;

  useEffect(() => {
    if (currentSectionProp !== currentSection) {
      setCurrentSection(currentSectionProp);

      if (refArr[currentSectionProp].current) {
        if (!scrollViewX || !scrollCtnWidth) return;
        (refArr[currentSectionProp].current as any).measure(
          (x, y, width, height, pageX, pageY) => {
            const isElementInView =
              pageX > scrollViewX &&
              pageX + width < scrollViewX + scrollCtnWidth;
            if (!isElementInView) {
              let totalWidth = 0;
              for (let i = 0; i <= currentSectionProp; i++) {
                refArr[i].current.measure(
                  (x, y, width, height, pageX, pageY) => {
                    if (i === 0) {
                      scrollViewRef.current.scrollTo({
                        x: 0,
                        animated: true,
                      });
                    }
                    totalWidth += width + 8;
                    if (i === currentSectionProp - 1 && scrollViewRef.current) {
                      console.log("i ", i);
                      scrollViewRef.current.scrollTo({
                        x: totalWidth,
                        animated: true,
                      });
                    }
                  }
                );
              }
            }
          }
        );
      }
    }
  }, [currentSectionProp]);

  const updateScrollViewToTop = () => {
    if (scrollViewRef?.current) {
      (scrollViewRef?.current as any).measure(
        (x, y, width, height, pageX, pageY) => {
          setScrollViewToTop(pageY);
          setScrollViewX(pageX);
        }
      );
    }
  };

  return (
    <View className="w-full px-4">
      <ScrollView
        showsHorizontalScrollIndicator={false}
        ref={scrollViewRef}
        horizontal
        onLayout={(event) => {
          const { height, width } = event.nativeEvent.layout;
          updateScrollViewToTop();
          setScrollCtnHeight(height);

          setScrollCtnWidth(width);
        }}
        style={{
          width: windowWidth - 32,
        }}
      >
        {productList.map(({ id, categoryName }, index) => {
          return (
            <SideCategoryItem
              key={id}
              icon={categoryName}
              index={index}
              data={categoryName}
              currentSection={currentSection}
              onPress={(id: number) => setCurrentCategoryKey({ index: id })}
              itemRef={refArr[index]}
            />
          );
        })}
      </ScrollView>
    </View>
  );
};

export default MenuSideCategory;

type SideCategoryItemProp = {
  index: number;
  onPress: (index: number) => void;
  currentSection: number;
  data: any;
  icon: string;
  itemRef?: any;
};

const SideMenuIcons = {
  ["Tea and Coffee"]: Coffee,
  ["Trà & Cascara"]: Combo,
  ["Trà ấm & Đồ không chứa cà phê"]: HotTea,
  ["Đồ uống đặc trưng"]: EggyolkSignature,
  ["Must-try Brews"]: ColdBrew,
  ["Cà phê Việt Nam"]: CoffeeVietNam,
  ["Đồ uống mùa hè"]: SummerDrink,
  ["Cà phê pha máy"]: CoffeeMachine,
  ["Cà phê pha thủ công"]: CraftCoffee,
  ["Merchandise"]: Merchandise,
  ["Combo"]: NewCombo,
};

const SideCategoryItem = ({
  index,
  onPress,
  currentSection,
  data,
  icon,
  itemRef,
}: SideCategoryItemProp) => {
  const isSelected = currentSection === index;
  const isSelectedRef = useRef(isSelected);
  const MenuIcon = useMemo(
    () => SideMenuIcons[icon as keyof typeof SideMenuIcons] || Coffee,
    []
  );

  const fillValue = useSharedValue(isSelected ? 1 : 0);
  const animatedProps = useAnimatedProps(
    () => {
      const fill = interpolateColor(
        fillValue.value,
        [0, 1],
        ["#E4E4E7", "#F75F34"]
      );
      return {
        fill,
        color: fill,
      };
    },
    [],
    createAnimatedPropAdapter(
      (props) => {
        if (Object.keys(props).includes("fill")) {
          props.fill = { type: 0, payload: processColor(props.fill) };
        }
      },
      ["fill"]
    )
  );

  useEffect(() => {
    if (isSelected !== isSelectedRef.current) {
      fillValue.value = withTiming(isSelected ? 1 : 0, { duration: 300 });
      backgroundColorValue.value = withTiming(isSelected ? 1 : 0, {
        duration: 300,
      });
      isSelectedRef.current = isSelected;
    }
  }, [isSelected]);

  const backgroundColorValue = useSharedValue(isSelected ? 1 : 0);
  const animatedBgColor = useAnimatedProps(() => {
    const backgroundColor = interpolateColor(
      backgroundColorValue.value,
      [0, 1],
      ["#FAFAFA", "#FFF6F4"]
    );
    return { backgroundColor };
  });

  return (
    <TouchableOpacity
      className="flex items-center justify-center p-2 px-1 w-[60px] h-[76px] bg-[#FAFAFA] rounded-2xl mr-2"
      activeOpacity={0.6}
      onPress={() => {
        onPress(index);
      }}
      ref={itemRef}
    >
      <Animated.View
        className="flex items-center justify-center p-2 px-1 w-[60px] h-[76px] rounded-2xl"
        style={animatedBgColor}
      >
        <MenuIcon animatedProps={animatedProps} />
        <Animated.Text
          className={`text-[10px] text-center`}
          style={[animatedProps]}
        >
          {data}
        </Animated.Text>
      </Animated.View>
    </TouchableOpacity>
  );
};
