import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  TextInput,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { UserType } from '@/features/LeChan/Customer/type';

interface TaggedUser {
  id: number;
  name: string;
  startIndex: number;
  endIndex: number;
}

interface TaggingTextInputProps {
  users: UserType[];
  placeholder?: string;
  value?: string;
  onChangeText?: (text: string, taggedUsers: TaggedUser[]) => void;
  maxHeight?: number;
  style?: any;
}

const TaggingTextInput: React.FC<TaggingTextInputProps> = ({
  users,
  placeholder = "Type your message...",
  value = "",
  onChangeText,
  maxHeight = 120,
  style,
}) => {
  const [text, setText] = useState(value);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestions, setSuggestions] = useState<UserType[]>([]);
  const [taggedUsers, setTaggedUsers] = useState<TaggedUser[]>([]);
  const [cursorPosition, setCursorPosition] = useState(0);
  const [mentionStartIndex, setMentionStartIndex] = useState(-1);
  const textInputRef = useRef<TextInput>(null);

  useEffect(() => {
    setText(value);
    // Parse existing tagged users from the text if needed
    parseTaggedUsers(value);
  }, [value]);

  const parseTaggedUsers = (inputText: string) => {
    // This function can be used to parse existing tagged users if the text comes with pre-tagged users
    // For now, we'll start with an empty array
    setTaggedUsers([]);
  };

  const handleTextChange = (inputText: string) => {
    setText(inputText);
    
    // Update cursor position to the end of the text when typing
    const newCursorPos = inputText.length;
    setCursorPosition(newCursorPos);
    
    // Find @ mentions
    const textBeforeCursor = inputText.substring(0, newCursorPos);
    const lastAtIndex = textBeforeCursor.lastIndexOf('@');
    
    if (lastAtIndex !== -1) {
      const textAfterAt = textBeforeCursor.substring(lastAtIndex + 1);
      
      // Check if there's a space after @, if so, don't show suggestions
      if (textAfterAt.includes(' ')) {
        setShowSuggestions(false);
        setMentionStartIndex(-1);
        return;
      }
      
      // Filter users based on the text after @
      const filteredUsers = users.filter(user =>
        user.name.toLowerCase().includes(textAfterAt.toLowerCase())
      );
      
      setSuggestions(filteredUsers);
      setShowSuggestions(filteredUsers.length > 0);
      setMentionStartIndex(lastAtIndex);
    } else {
      setShowSuggestions(false);
      setMentionStartIndex(-1);
    }

    // Call the parent's onChangeText if provided
    if (onChangeText) {
      onChangeText(inputText, taggedUsers);
    }
  };

  const handleUserSelect = (user: UserType) => {
    if (mentionStartIndex === -1) return;

    // Find the end of the current mention being typed
    const currentCursorPos = cursorPosition || text.length;
    const beforeMention = text.substring(0, mentionStartIndex);
    const afterMention = text.substring(currentCursorPos);
    const newText = beforeMention + `@${user.name} ` + afterMention;
    
    // Update tagged users array
    const newTaggedUser: TaggedUser = {
      id: user.id,
      name: user.name,
      startIndex: mentionStartIndex,
      endIndex: mentionStartIndex + user.name.length + 1, // +1 for @
    };
    
    const updatedTaggedUsers = [...taggedUsers, newTaggedUser];
    setTaggedUsers(updatedTaggedUsers);
    
    setText(newText);
    setShowSuggestions(false);
    setMentionStartIndex(-1);
    
    // Set cursor position after the tagged user
    const newCursorPosition = mentionStartIndex + user.name.length + 2; // +2 for @ and space
    setCursorPosition(newCursorPosition);
    
    setTimeout(() => {
      textInputRef.current?.setNativeProps({
        selection: { start: newCursorPosition, end: newCursorPosition }
      });
    }, 0);

    // Call the parent's onChangeText if provided
    if (onChangeText) {
      onChangeText(newText, updatedTaggedUsers);
    }
  };

  const handleSelectionChange = (event: any) => {
    setCursorPosition(event.nativeEvent.selection.start);
  };

  const renderSuggestionItem = ({ item }: { item: UserType }) => (
    <TouchableOpacity
      style={styles.suggestionItem}
      onPress={() => handleUserSelect(item)}
      activeOpacity={0.7}
    >
      <View style={styles.suggestionContent}>
        <Text style={styles.suggestionName}>{item.name}</Text>
        <Text style={styles.suggestionPosition}>{item.position}</Text>
      </View>
    </TouchableOpacity>
  );

  const renderFormattedText = () => {
    if (taggedUsers.length === 0) {
      return <Text style={styles.placeholderText}>{text || placeholder}</Text>;
    }

    const parts = [];
    let lastIndex = 0;

    taggedUsers.forEach((taggedUser, index) => {
      // Add text before the tagged user
      if (taggedUser.startIndex > lastIndex) {
        parts.push(
          <Text key={`text-${index}`} style={styles.normalText}>
            {text.substring(lastIndex, taggedUser.startIndex)}
          </Text>
        );
      }

      // Add the tagged user with special styling
      parts.push(
        <Text key={`tag-${index}`} style={styles.taggedText}>
          @{taggedUser.name}
        </Text>
      );

      lastIndex = taggedUser.endIndex + 1; // +1 for the space after the name
    });

    // Add remaining text
    if (lastIndex < text.length) {
      parts.push(
        <Text key="text-end" style={styles.normalText}>
          {text.substring(lastIndex)}
        </Text>
      );
    }

    return <Text>{parts}</Text>;
  };

  return (
    <View style={[styles.container, style]}>
      <View style={styles.inputContainer}>
        <TextInput
          ref={textInputRef}
          style={[styles.textInput, { maxHeight }]}
          value={text}
          onChangeText={handleTextChange}
          onSelectionChange={handleSelectionChange}
          placeholder={placeholder}
          placeholderTextColor="#999"
          multiline
          textAlignVertical="top"
        />
      </View>
      
      {showSuggestions && (
        <View style={styles.suggestionsContainer}>
          <FlatList
            data={suggestions}
            renderItem={renderSuggestionItem}
            keyExtractor={(item) => item.id.toString()}
            style={styles.suggestionsList}
            keyboardShouldPersistTaps="handled"
          />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    zIndex:9
  },
  inputContainer: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    backgroundColor: '#fff',
  },
  textInput: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    minHeight: 36,
  },
  suggestionsContainer: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderTopWidth: 0,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
    maxHeight: 150,
    zIndex: 1000,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  suggestionsList: {
    maxHeight: 150,
  },
  suggestionItem: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  suggestionContent: {
    flexDirection: 'column',
  },
  suggestionName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  suggestionPosition: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  placeholderText: {
    color: '#999',
    fontSize: 16,
  },
  normalText: {
    color: '#333',
    fontSize: 16,
  },
  taggedText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '600',
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 4,
  },
});

export default TaggingTextInput;