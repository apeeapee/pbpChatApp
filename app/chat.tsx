import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import {
  addDoc,
  messagesCollection,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
} from "../firebase";

interface Message {
  id: string;
  text: string;
  user: string;
  createdAt: any;
}

export default function ChatScreen() {
  const router = useRouter();
  const { name } = useLocalSearchParams();
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const flatListRef = useRef<FlatList>(null);
  const [fadeAnim] = useState(new Animated.Value(0));

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();

    const q = query(messagesCollection, orderBy("createdAt", "asc"));
    const unsub = onSnapshot(q, (snapshot) => {
      const list = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Message[];
      setMessages(list);

      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 50);
    });

    return () => unsub();
  }, []);

  const sendMessage = async () => {
    if (!message.trim()) return;

    await addDoc(messagesCollection, {
      text: message,
      user: name,
      createdAt: serverTimestamp(),
    });

    setMessage("");

    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  const renderItem = ({ item }: { item: Message }) => {
    const isMyMessage = item.user === name;

    return (
      <Animated.View
        style={[
          styles.messageContainer,
          isMyMessage ? styles.myMessageContainer : styles.otherMessageContainer,
          { opacity: fadeAnim },
        ]}
      >
        {!isMyMessage && (
          <LinearGradient
            colors={["#667eea", "#764ba2"]}
            style={styles.avatar}
          >
            <Text style={styles.avatarText}>
              {item.user?.charAt(0).toUpperCase()}
            </Text>
          </LinearGradient>
        )}

        <View style={{ maxWidth: "75%" }}>
          {!isMyMessage && <Text style={styles.senderName}>{item.user}</Text>}

          <View
            style={[
              styles.messageBubble,
              isMyMessage ? styles.myMessage : styles.otherMessage,
            ]}
          >
            <Text
              style={[
                styles.messageText,
                isMyMessage ? styles.myMessageText : styles.otherMessageText,
              ]}
            >
              {item.text}
            </Text>
          </View>
        </View>

        {isMyMessage && (
          <LinearGradient
            colors={["#f093fb", "#764ba2"]}
            style={[styles.avatar, styles.myAvatar]}
          >
            <Text style={styles.avatarText}>
              {item.user?.charAt(0).toUpperCase()}
            </Text>
          </LinearGradient>
        )}
      </Animated.View>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* HEADER with Gradient */}
      <LinearGradient
        colors={["#667eea", "#764ba2", "#f093fb"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backButton}
          >
            <View style={styles.backButtonCircle}>
              <Ionicons name="arrow-back" size={20} color="#667eea" />
            </View>
          </TouchableOpacity>

          <LinearGradient
            colors={["rgba(255,255,255,0.3)", "rgba(255,255,255,0.1)"]}
            style={styles.headerAvatar}
          >
            <Text style={styles.headerAvatarText}>
              {name?.toString().charAt(0).toUpperCase()}
            </Text>
          </LinearGradient>

          <View style={styles.headerTextContainer}>
            <Text style={styles.headerTitle}>Chat Room 💬</Text>
            <View style={styles.statusContainer}>
              <View style={styles.onlineDot} />
              <Text style={styles.headerSubtitle}>
                {messages.length} messages • Online
              </Text>
            </View>
          </View>

          <TouchableOpacity style={styles.moreButton}>
            <View style={styles.moreButtonCircle}>
              <Ionicons name="ellipsis-vertical" size={18} color="#667eea" />
            </View>
          </TouchableOpacity>
        </View>
      </LinearGradient>

      {/* Background Pattern */}
      <View style={styles.backgroundPattern}>
        <View style={styles.patternCircle1} />
        <View style={styles.patternCircle2} />
      </View>

      {/* LIST PESAN */}
      <KeyboardAvoidingView
        style={styles.chatContainer}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={0}
      >
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.messagesList}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() =>
            flatListRef.current?.scrollToEnd({ animated: true })
          }
        />

        {/* INPUT PESAN */}
        <View style={styles.inputContainer}>
          <View style={styles.inputWrapper}>
            <View style={styles.inputBox}>
              <TextInput
                style={styles.input}
                placeholder="Type a message..."
                placeholderTextColor="#999"
                value={message}
                onChangeText={setMessage}
                multiline
                maxLength={500}
              />

              {message.trim().length > 0 && (
                <TouchableOpacity
                  onPress={() => setMessage("")}
                  style={styles.clearButton}
                >
                  <Ionicons name="close-circle" size={20} color="#ccc" />
                </TouchableOpacity>
              )}
            </View>

            <TouchableOpacity
              style={[
                styles.sendButton,
                !message.trim() && styles.sendButtonDisabled,
              ]}
              onPress={sendMessage}
              disabled={!message.trim()}
              activeOpacity={0.9}
            >
              <LinearGradient
                colors={
                  message.trim()
                    ? ["#667eea", "#764ba2"]
                    : ["#d0d0d0", "#a0a0a0"]
                }
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.sendButtonGradient}
              >
                <Ionicons name="send" size={20} color="#fff" />
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f9fa",
  },

  /* ---------- HEADER ---------- */
  header: {
    paddingTop: Platform.OS === "ios" ? 50 : 40,
    paddingBottom: 16,
    paddingHorizontal: 16,
    elevation: 8,
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
  headerContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  backButton: {
    marginRight: 8,
  },
  backButtonCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  headerAvatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.5)",
  },
  headerAvatarText: {
    fontSize: 18,
    color: "#fff",
    fontWeight: "800",
  },
  headerTextContainer: {
    flex: 1,
    marginLeft: 12,
  },
  headerTitle: {
    fontSize: 19,
    fontWeight: "800",
    color: "#fff",
    textShadowColor: "rgba(0,0,0,0.2)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  statusContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 2,
  },
  onlineDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#4ade80",
    marginRight: 6,
  },
  headerSubtitle: {
    fontSize: 12,
    color: "rgba(255,255,255,0.9)",
    fontWeight: "600",
  },
  moreButton: {},
  moreButtonCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.25)",
    justifyContent: "center",
    alignItems: "center",
  },

  /* ---------- BACKGROUND ---------- */
  backgroundPattern: {
    position: "absolute",
    width: "100%",
    height: "100%",
    zIndex: 0,
  },
  patternCircle1: {
    position: "absolute",
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: "rgba(102, 126, 234, 0.03)",
    top: "20%",
    right: -50,
  },
  patternCircle2: {
    position: "absolute",
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: "rgba(118, 75, 162, 0.03)",
    bottom: "30%",
    left: -30,
  },

  /* ---------- CHAT CONTAINER ---------- */
  chatContainer: {
    flex: 1,
    zIndex: 1,
  },

  /* ---------- LIST PESAN ---------- */
  messagesList: {
    padding: 16,
    paddingBottom: 20,
  },
  messageContainer: {
    flexDirection: "row",
    marginBottom: 16,
    alignItems: "flex-end",
  },
  myMessageContainer: {
    justifyContent: "flex-end",
  },
  otherMessageContainer: {
    justifyContent: "flex-start",
  },

  /* ---------- AVATAR ---------- */
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: 6,
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  myAvatar: {},
  avatarText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "800",
  },

  senderName: {
    fontSize: 12,
    color: "#666",
    marginBottom: 4,
    marginLeft: 12,
    fontWeight: "700",
  },

  messageBubble: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 20,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  myMessage: {
    backgroundColor: "#667eea",
    borderBottomRightRadius: 6,
  },
  otherMessage: {
    backgroundColor: "#fff",
    borderBottomLeftRadius: 6,
  },
  messageText: {
    fontSize: 15,
    lineHeight: 21,
    fontWeight: "500",
  },
  myMessageText: {
    color: "#fff",
  },
  otherMessageText: {
    color: "#333",
  },

  /* ---------- INPUT PESAN ---------- */
  inputContainer: {
    backgroundColor: "#fff",
    paddingHorizontal: 14,
    paddingVertical: 12,
    paddingBottom: Platform.OS === "ios" ? 32 : 12,
    borderTopWidth: 1,
    borderTopColor: "#e8e8e8",
    elevation: 8,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: -2 },
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 10,
  },
  inputBox: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f8f9fa",
    borderRadius: 24,
    paddingHorizontal: 18,
    paddingVertical: 4,
    borderWidth: 2,
    borderColor: "#f0f0f0",
  },
  input: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 15,
    maxHeight: 100,
    color: "#333",
    fontWeight: "500",
  },
  clearButton: {
    marginLeft: 8,
    padding: 4,
  },
  sendButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    overflow: "hidden",
    elevation: 4,
    shadowColor: "#667eea",
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  sendButtonDisabled: {
    opacity: 0.6,
    elevation: 2,
  },
  sendButtonGradient: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
});
