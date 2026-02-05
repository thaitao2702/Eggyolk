import React, { useEffect, useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";

export type TabType = {
  title: string;
  id: string;
  component: React.ReactNode;
};

export type TabBtnRenderFuncType = {
  tab: TabType;
  isSelected: boolean;
  onPress: () => void;
  index: number;
};

type TabsPropsType = {
  tabs: TabType[];
  shouldReRender?: boolean;
  onChangeTab?: (tabId: string) => void;
  tabBtnRenderFunc?: ({
    tab,
    isSelected,
    onPress,
  }: TabBtnRenderFuncType) => React.ReactNode;
};

const Tabs = ({
  tabs,
  shouldReRender = false,
  onChangeTab,
  tabBtnRenderFunc,
}: TabsPropsType) => {
  const [activeTab, setActiveTab] = useState(tabs[0].id);

  useEffect(() => {
    onChangeTab && onChangeTab(activeTab);
  }, [activeTab]);

  return (
    <View className="flex-1">
      <View className="flex-row">
        {tabs.map((tab, index) => {
          if (tabBtnRenderFunc)
            return tabBtnRenderFunc({
              tab,
              isSelected: activeTab === tab.id,
              onPress: () => setActiveTab(tab.id),
              index,
            });
          return (
            <TouchableOpacity
              activeOpacity={0.68}
              key={tab.id}
              onPress={() => {
                setActiveTab(tab.id);
              }}
              className="w-1/2 justify-center items-center py-3"
              style={{
                borderBottomWidth: 2,
                borderColor: activeTab === tab.id ? "#F75F34" : "transparent",
              }}
            >
              <Text
                style={{
                  color: activeTab === tab.id ? "#F75F34" : "#70707B",
                  fontWeight: activeTab === tab.id ? "500" : "normal",
                }}
              >
                {tab.title}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
      {tabs.map((tab, index) => (
        <View
          key={index}
          className="flex-1"
          style={{
            display: activeTab === tab.id ? "flex" : "none",
          }}
        >
          {tab.component}
        </View>
      ))}
    </View>
  );
};

export default Tabs;
