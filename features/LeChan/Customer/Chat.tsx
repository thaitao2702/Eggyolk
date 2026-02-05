import { ChevronRight } from "@/components/SVGIcons";
import { Route } from "expo-router/build/Route";
import { useState } from "react";
import { TouchableOpacity, View, Text, ScrollView } from "react-native";
import { UserType } from "./type";
import TaggingTextInput from "@/components/TaggingTextInput";
import axiosInstance from "@/lib/api";
import { useAlert } from "@/hooks/useAlert";
import { AlertType } from "@/interface";
import LoadingIndicator from "@/components/LoadingIndicator";
import { stripHtmlRN } from "@/utils";

export type ChatDataType = {
  author: string;
  body: string;
  date: string;
};

export type ChatPropsType = {
  id: number;
  data: ChatDataType[];
  users: UserType[];
};

export const postSendMessage = async (params: any) => {
  const response = await axiosInstance.post(`dispatch/customer/send_chat`, {
    params,
  });
  console.log("update message params", params);
  return response.data;
};

const Chat = ({ data, users, id }: ChatPropsType) => {
  const { showAlert } = useAlert();
  const [isShow, setIsShow] = useState(true);
  const [isSubmiting, setIsSubmiting] = useState(false);
  const [chatItems, setChatItems] = useState<ChatDataType[]>(data || []);
  const [newMessage, setNewMessage] = useState("");
  const [taggedUsers, setTaggedUsers] = useState<any[]>([]);

  const handleMessageChange = (text: string, tags: any[]) => {
    setNewMessage(text);
    setTaggedUsers(tags);
  };

  const handleSendMessage = async () => {
    if (newMessage.trim()) {
      const newChatItem: ChatDataType = {
        author: "You",
        body: newMessage,
        date: new Date().toISOString(),
      };
      const params = {
        id,
        message: newMessage,
        ...(taggedUsers.length > 0
          ? { taggedEmails: taggedUsers.map((user) => user.email) }
          : {}),
      };
      try {
        setIsSubmiting(true);
        const res = await postSendMessage(params);
        console.log("update message res", res);
        if (res && res?.result?.status === "SUCCESS") {
          setChatItems([...chatItems, newChatItem]);
          setNewMessage("");
          setTaggedUsers([]);
        } else {
          showAlert({
            message: res?.result?.message || "Gửi tin nhắn không thành công",
            type: AlertType.danger,
          });
        }
      } catch (error) {
        console.log("send message error", error);
        showAlert({
          message: "Gửi tin nhắn không thành công",
          type: AlertType.danger,
        });
      } finally {
        setIsSubmiting(false);
      }
    }
  };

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
            onPress={() => setIsShow((prev) => !prev)}
          >
            <Text className="font-bold text-lg text-[#133E87] ">Trao đổi</Text>
            <View className="flex-row items-center">
              <View
                style={{
                  transform: [{ rotate: isShow ? "90deg" : "0deg" }],
                  marginLeft: 6,
                }}
              >
                <ChevronRight width={20} height={20} />
              </View>
            </View>
          </TouchableOpacity>

          {isShow && (
            <View className="px-2.5">
              {data && data.length > 0 && (
                <ScrollView
                  className="flex-1 p-2.5 h-[300px] border border-gray-400 rounded-lg mb-3"
                  showsVerticalScrollIndicator={false}
                >
                  {chatItems.map((chat: any, index: number) => (
                    <ChatItem key={index} data={chat} />
                  ))}
                </ScrollView>
              )}

              {/* Tagging Text Input */}
              <View className="mb-3">
                <TaggingTextInput
                  users={users}
                  placeholder="Type @ to mention users..."
                  value={newMessage}
                  onChangeText={handleMessageChange}
                  style={{ marginBottom: 8 }}
                />
                <View className="flex-row justify-end">
                  <TouchableOpacity
                    className="bg-[#40813F] py-2 px-8 rounded-xl"
                    onPress={handleSendMessage}
                    activeOpacity={0.8}
                  >
                    {isSubmiting ? (
                      <LoadingIndicator />
                    ) : (
                      <Text className="text-white text-center font-semibold">
                        Gửi
                      </Text>
                    )}
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          )}
        </View>
      </View>
    </>
  );
};
export default Chat;

const ChatItem = ({ data }: { data: ChatDataType }) => {
  const { body, author, date } = data;
  const message = stripHtmlRN(body)
  return (
    <View className="mb-3">
      <Text className="font-bold">{author}</Text>
      <Text>{message}</Text>
    </View>
  );
};
