import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  FlatList,
  Image,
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
  serverTimestamp
} from "../firebase";

interface Message {
  id: string;
  text: string;
  user: string;
  createdAt: any;
  imageUrl?: string; // Tambahkan properti imageUrl
}

export default function ChatScreen() {
  const router = useRouter();
  const { name } = useLocalSearchParams();
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [uploading, setUploading] = useState(false);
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

  const handleBack = () => {
    router.back();
  };

  const renderItem = ({ item }: { item: Message }) => {
    const isMyMessage = item.user === name;

    // Jika ada imageUrl → tampilkan bubble gambar
    if (item.imageUrl) {
      return (
        <View
          style={[
            styles.messageContainer,
            isMyMessage ? styles.myMessageContainer : styles.otherMessageContainer,
          ]}
        >
          {!isMyMessage && (
            <LinearGradient colors={["#2c3e50", "#4ca1af"]} style={styles.avatar}>
              <Text style={styles.avatarText}>
                {item.user?.charAt(0).toUpperCase()}
              </Text>
            </LinearGradient>
          )}

          <View style={{ maxWidth: "75%" }}>
            {!isMyMessage && <Text style={styles.senderName}>{item.user}</Text>}
            <View style={styles.imageBubble}>
              <Image
                source={{ uri: item.imageUrl }}
                style={styles.messageImage}
                resizeMode="cover"
              />
            </View>
          </View>

          {isMyMessage && (
            <LinearGradient colors={["#00f260", "#0575e6"]} style={styles.avatar}>
              <Text style={styles.avatarText}>
                {item.user?.charAt(0).toUpperCase()}
              </Text>
            </LinearGradient>
          )}
        </View>
      );
    }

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
            colors={["#2c3e50", "#4ca1af"]}
            style={styles.avatar}
          >
            <Text style={styles.avatarText}>
              {item.user?.charAt(0).toUpperCase()}
            </Text>
          </LinearGradient>
        )}

        <View style={{ maxWidth: "75%" }}>
          {!isMyMessage && <Text style={styles.senderName}>{item.user}</Text>}

          {isMyMessage ? (
            <LinearGradient
              colors={["#00f260", "#0575e6"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[styles.messageBubble, styles.myMessage]}
            >
              <Text style={[styles.messageText, styles.myMessageText]}>
                {item.text}
              </Text>
            </LinearGradient>
          ) : (
            <View style={[styles.messageBubble, styles.otherMessage]}>
              <Text style={[styles.messageText, styles.otherMessageText]}>
                {item.text}
              </Text>
            </View>
          )}
        </View>

        {isMyMessage && (
          <LinearGradient
            colors={["#00f260", "#0575e6"]}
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

  async function pickImageAndSend() {
    try {
      // Minta izin galeri
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        alert("Izin galeri ditolak.");
        return;
      }

      // Buka picker
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: false,
        quality: 0.8,
      });
      if (res.canceled) return;

      const asset = res.assets?.[0];
      if (!asset?.uri) return;

      setUploading(true);

      // Upload tercepat → Cloudinary (tanpa Firebase Storage)
      const imageUrl = await uploadToCloudinary(asset.uri, asset.mimeType || "image/jpeg");

      // Simpan URL ke Firestore (seperti pesan teks)
      await addDoc(messagesCollection, {
        imageUrl,
        text: "",
        user: name,
        createdAt: serverTimestamp(),
      });

      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 120);
    } catch (e: any) {
      console.log(
        "upload image error:",
        e?.code,
        e?.message,
        e?.customData?.serverResponse || e
      );
      alert(e?.message || "Gagal mengupload gambar.");
    } finally {
      setUploading(false);
    }
  }

  const CLOUD_NAME = "dopqijkh6";
  const UPLOAD_PRESET = "chatapp"; // ganti ke nama unsigned kamu

  async function uploadToCloudinary(uri: string, mime: string = "image/jpeg"): Promise<string> {
    const ext = (mime.split("/")[1] || "jpg").toLowerCase();
    const form = new FormData();
    form.append("file", { uri, name: `michat_${Date.now()}.${ext}`, type: mime } as any);
    form.append("upload_preset", UPLOAD_PRESET);
    form.append("folder", "michat"); // optional untuk rapi

    const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, {
      method: "POST",
      body: form,
    });
    const json = await res.json();
    if (!res.ok || !json?.secure_url) {
      console.log("Cloudinary error:", json);
      throw new Error(json?.error?.message || "Cloudinary upload gagal");
    }
    return json.secure_url as string;
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={65}
    >
      <StatusBar barStyle="light-content" backgroundColor="#0f0c29" />

      {/* HEADER with Dark Gradient */}
      <LinearGradient
        colors={["#0f0c29", "#302b63", "#24243e"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <TouchableOpacity
            onPress={handleBack}
            style={styles.backButton}
            activeOpacity={0.7}
          >
            <View style={styles.backButtonCircle}>
              <Ionicons name="arrow-back" size={20} color="#00f260" />
            </View>
          </TouchableOpacity>

          <View style={styles.headerAvatarContainer}>
             <LinearGradient
              colors={["#00f260", "#0575e6"]}
              style={styles.headerAvatarGradient}
            >
              <View style={styles.headerAvatarInner}>
                <Text style={styles.headerAvatarText}>
                  {name?.toString().charAt(0).toUpperCase()}
                </Text>
              </View>
            </LinearGradient>
          </View>

          <View style={styles.headerTextContainer}>
            <Text style={styles.headerTitle}>MICHAT ROOM</Text>
            <View style={styles.statusContainer}>
              <View style={styles.onlineDot} />
              <Text style={styles.headerSubtitle}>
                {messages.length} Pesan
              </Text>
            </View>
          </View>

          <TouchableOpacity style={styles.moreButton} activeOpacity={0.7}>
            <View style={styles.moreButtonCircle}>
              <Ionicons name="ellipsis-vertical" size={18} color="#00f260" />
            </View>
          </TouchableOpacity>
        </View>
      </LinearGradient>

      {/* Background Neon Glows */}
      <View style={styles.backgroundPattern}>
        <View style={styles.neonGlow1} />
        <View style={styles.neonGlow2} />
      </View>

      {/* LIST PESAN */}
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
          {/* Tombol pilih gambar */}
          <TouchableOpacity
            style={styles.mediaButton}
            onPress={pickImageAndSend}
            disabled={uploading}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={uploading ? ["#2c3e50", "#4ca1af"] : ["#00f260", "#0575e6"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.mediaButtonGradient}
            >
              <Ionicons name="image" size={20} color="#fff" />
            </LinearGradient>
          </TouchableOpacity>

          {/* Box input teks + tombol kirim yang sudah ada */}
          <View style={styles.inputBox}>
            <TextInput
              style={styles.input}
              placeholder="Chat Disini..."
              placeholderTextColor="rgba(255,255,255,0.4)"
              value={message}
              onChangeText={setMessage}
              multiline
              maxLength={500}
            />

            {message.trim().length > 0 && (
              <TouchableOpacity
                onPress={() => setMessage("")}
                style={styles.clearButton}
                activeOpacity={0.7}
              >
                <Ionicons name="close-circle" size={20} color="#00f260" />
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
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={
                message.trim()
                  ? ["#00f260", "#0575e6"]
                  : ["#2c3e50", "#4ca1af"]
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
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0f0c29", // Dark background
  },

  /* ---------- HEADER ---------- */
  header: {
    paddingTop: Platform.OS === "ios" ? 25 : 20,
    paddingBottom: 16,
    paddingHorizontal: 16,
    elevation: 8,
    shadowColor: "#00f260", // Neon shadow
    shadowOpacity: 0.3,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    zIndex: 10,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0, 242, 96, 0.1)",
  },
  headerContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  backButton: {
    marginRight: 12,
  },
  backButtonCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.1)",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(0, 242, 96, 0.3)",
  },
  headerAvatarContainer: {
    marginRight: 12,
  },
  headerAvatarGradient: {
    width: 42,
    height: 42,
    borderRadius: 21,
    padding: 2,
    justifyContent: "center",
    alignItems: "center",
  },
  headerAvatarInner: {
    width: "100%",
    height: "100%",
    borderRadius: 20,
    backgroundColor: "#0f0c29",
    justifyContent: "center",
    alignItems: "center",
  },
  headerAvatarText: {
    fontSize: 18,
    color: "#fff",
    fontWeight: "800",
  },
  headerTextContainer: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "900",
    color: "#fff",
    letterSpacing: 1,
    textShadowColor: "rgba(0, 242, 96, 0.5)",
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 5,
  },
  statusContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 2,
  },
  onlineDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#00f260",
    marginRight: 6,
    shadowColor: "#00f260",
    shadowOpacity: 1,
    shadowRadius: 4,
  },
  headerSubtitle: {
    fontSize: 10,
    color: "rgba(255,255,255,0.6)",
    fontWeight: "600",
    letterSpacing: 0.5,
  },
  moreButton: {},
  moreButtonCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.05)",
    justifyContent: "center",
    alignItems: "center",
  },

  /* ---------- BACKGROUND NEON ---------- */
  backgroundPattern: {
    position: "absolute",
    width: "100%",
    height: "100%",
    zIndex: 0,
  },
  neonGlow1: {
    position: "absolute",
    top: "20%",
    right: -50,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: "#0575e6",
    opacity: 0.1,
    transform: [{ scale: 1.5 }],
  },
  neonGlow2: {
    position: "absolute",
    bottom: "30%",
    left: -30,
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: "#00f260",
    opacity: 0.08,
    transform: [{ scale: 1.5 }],
  },

  /* ---------- LIST PESAN ---------- */
  messagesList: {
    padding: 16,
    paddingBottom: 10,
    flexGrow: 1,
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
    width: 34,
    height: 34,
    borderRadius: 17,
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: 6,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
  },
  myAvatar: {
    borderColor: "#00f260",
  },
  avatarText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "800",
  },

  senderName: {
    fontSize: 10,
    color: "rgba(255,255,255,0.5)",
    marginBottom: 4,
    marginLeft: 12,
    fontWeight: "700",
    letterSpacing: 0.5,
  },

  messageBubble: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 16,
    maxWidth: "100%",
  },
  myMessage: {
    // Gradient handled inline
    borderBottomRightRadius: 4,
    shadowColor: "#00f260",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  otherMessage: {
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.05)",
  },
  messageText: {
    fontSize: 15,
    lineHeight: 21,
    fontWeight: "500",
    fontFamily: Platform.OS === "ios" ? "Arial" : "monospace",
  },
  myMessageText: {
    color: "#fff",
  },
  otherMessageText: {
    color: "#e0e0e0",
  },
  imageBubble: {
    borderRadius: 16,
    overflow: "hidden",
    marginTop: 4,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.1)",
  },
  messageImage: {
    width: "100%",
    height: 200,
  },

  /* ---------- INPUT PESAN ---------- */
  inputContainer: {
    backgroundColor: "#0f0c29",
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: Platform.OS === "ios" ? 34 : 12,
    borderTopWidth: 1,
    borderTopColor: "rgba(0, 242, 96, 0.1)",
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
    backgroundColor: "rgba(0, 0, 0, 0.3)",
    borderRadius: 24,
    paddingHorizontal: 18,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: "rgba(0, 242, 96, 0.3)",
    minHeight: 50,
  },
  input: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 15,
    maxHeight: 100,
    color: "#fff",
    fontWeight: "500",
    fontFamily: Platform.OS === "ios" ? "Courier" : "monospace",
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
    shadowColor: "#00f260",
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  sendButtonDisabled: {
    opacity: 0.5,
    elevation: 0,
  },
  sendButtonGradient: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  mediaButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    overflow: "hidden",
    elevation: 4,
    shadowColor: "#00f260",
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  mediaButtonGradient: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
});
