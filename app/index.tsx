import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  Animated,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function LoginScreen() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [fadeAnim] = useState(new Animated.Value(0));
  const [scaleAnim] = useState(new Animated.Value(0.8));
  const [slideAnim] = useState(new Animated.Value(50));

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 20,
        friction: 7,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const handleLogin = () => {
    if (!name.trim()) return;
    router.push({ pathname: "/chat", params: { name } });
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0f0c29" />

      {/* Background Gradient Gelap */}
      <LinearGradient
        colors={["#0f0c29", "#302b63", "#24243e"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradient}
      >
        {/* Efek Cahaya Neon Background */}
        <View style={styles.neonGlow1} />
        <View style={styles.neonGlow2} />

        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.keyboardView}
        >
          <View style={styles.content}>
            {/* Logo Area */}
            <Animated.View
              style={[
                styles.logoContainer,
                {
                  opacity: fadeAnim,
                  transform: [{ scale: scaleAnim }],
                },
              ]}
            >
              <View style={styles.logoOuterRing}>
                <View style={styles.logoInnerRing}>
                  <LinearGradient
                    colors={["#00f260", "#0575e6"]}
                    style={styles.logoGradient}
                  >
                    <Ionicons name="planet" size={60} color="#fff" />
                  </LinearGradient>
                </View>
              </View>
            </Animated.View>

            {/* Title Area */}
            <Animated.View
              style={{
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
                alignItems: "center",
              }}
            >
              <Text style={styles.title}>MICHAT</Text>
              <Text style={styles.subtitle}>
                Masukan Nama dulu
              </Text>
            </Animated.View>

            {/* Input Card */}
            <Animated.View
              style={[
                styles.inputCard,
                {
                  opacity: fadeAnim,
                  transform: [{ translateY: slideAnim }],
                },
              ]}
            >
              <View style={styles.inputContainer}>
                <View style={styles.iconWrapper}>
                  <Ionicons name="finger-print" size={22} color="#00f260" />
                </View>
                <TextInput
                  style={styles.input}
                  placeholder="Identify yourself..."
                  placeholderTextColor="rgba(255,255,255,0.4)"
                  value={name}
                  onChangeText={setName}
                  autoCapitalize="words"
                  maxLength={20}
                />
                {name.trim().length > 0 && (
                  <TouchableOpacity onPress={() => setName("")}>
                    <Ionicons name="close" size={20} color="#00f260" />
                  </TouchableOpacity>
                )}
              </View>

              {/* Login Button */}
              <TouchableOpacity
                style={[
                  styles.button,
                  !name.trim() && styles.buttonDisabled,
                ]}
                onPress={handleLogin}
                disabled={!name.trim()}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={
                    name.trim()
                      ? ["#00f260", "#0575e6"]
                      : ["#2c3e50", "#4ca1af"]
                  }
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.buttonGradient}
                >
                  <Text style={styles.buttonText}>MASUK</Text>
                  <Ionicons name="rocket-outline" size={20} color="#fff" />
                </LinearGradient>
              </TouchableOpacity>

              {/* Tech Stats */}
              <View style={styles.statsContainer}>
                <View style={styles.statItem}>
                  <Text style={styles.statLabel}>NAMA</Text>
                  <Text style={styles.statValue}>Arya Pradana</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                  <Text style={styles.statLabel}>NIM</Text>
                  <Text style={styles.statValue}>24060123140125</Text>
                </View>
              </View>
            </Animated.View>

            {/* Footer */}
            <Animated.View
              style={[
                styles.footer,
                { opacity: fadeAnim },
              ]}
            >
              <Ionicons name="shield-checkmark" size={14} color="#00f260" />
              <Text style={styles.footerText}>AMAN POKOKNYA MAH</Text>
            </Animated.View>
          </View>
        </KeyboardAvoidingView>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0f0c29",
  },
  gradient: {
    flex: 1,
  },
  /* Neon Glow Effects */
  neonGlow1: {
    position: "absolute",
    top: -100,
    left: -50,
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: "#0575e6",
    opacity: 0.15,
    transform: [{ scale: 1.5 }],
  },
  neonGlow2: {
    position: "absolute",
    bottom: -50,
    right: -50,
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: "#00f260",
    opacity: 0.1,
    transform: [{ scale: 1.5 }],
  },
  keyboardView: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 24,
  },

  /* Logo Styles */
  logoContainer: {
    alignItems: "center",
    marginBottom: 40,
  },
  logoOuterRing: {
    width: 130,
    height: 130,
    borderRadius: 65,
    borderWidth: 1,
    borderColor: "rgba(0, 242, 96, 0.3)",
    justifyContent: "center",
    alignItems: "center",
    borderStyle: "dashed",
  },
  logoInnerRing: {
    width: 110,
    height: 110,
    borderRadius: 55,
    borderWidth: 1,
    borderColor: "rgba(5, 117, 230, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 5,
  },
  logoGradient: {
    width: "100%",
    height: "100%",
    borderRadius: 50,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#00f260",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 20,
    elevation: 15,
  },

  /* Typography */
  title: {
    fontSize: 32,
    fontWeight: "900",
    color: "#fff",
    letterSpacing: 2,
    marginBottom: 8,
    textShadowColor: "rgba(0, 242, 96, 0.5)",
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  subtitle: {
    fontSize: 14,
    color: "rgba(255,255,255,0.6)",
    marginBottom: 40,
    letterSpacing: 1,
    textTransform: "uppercase",
  },

  /* Input Card */
  inputCard: {
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.1)",
    backdropFilter: "blur(10px)", // Works on some platforms
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.3)",
    borderRadius: 12,
    paddingHorizontal: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "rgba(0, 242, 96, 0.3)",
    height: 55,
  },
  iconWrapper: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    color: "#fff",
    fontSize: 16,
    fontFamily: Platform.OS === "ios" ? "Courier" : "monospace", // Monospace font for tech feel
    fontWeight: "600",
  },

  /* Button */
  button: {
    borderRadius: 12,
    overflow: "hidden",
    marginBottom: 24,
    shadowColor: "#00f260",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  buttonDisabled: {
    opacity: 0.5,
    shadowOpacity: 0,
  },
  buttonGradient: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 16,
    gap: 10,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
    letterSpacing: 1.5,
  },

  /* Stats */
  statsContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 10,
  },
  statItem: {
    alignItems: "center",
  },
  statLabel: {
    fontSize: 10,
    color: "rgba(255,255,255,0.4)",
    marginBottom: 2,
  },
  statValue: {
    fontSize: 12,
    color: "#00f260",
    fontWeight: "bold",
  },
  statDivider: {
    width: 1,
    height: 20,
    backgroundColor: "rgba(255,255,255,0.1)",
    marginHorizontal: 20,
  },

  /* Footer */
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 40,
    gap: 6,
  },
  footerText: {
    color: "#00f260",
    fontSize: 10,
    letterSpacing: 1,
    opacity: 0.8,
  },
});
