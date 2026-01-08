import { StyleSheet, Text, View, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router"; // Điều hướng
import "../firebaseConfig";

export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Chào mừng đến với Chóp Chép!</Text>
      <Text style={styles.subtitle}>Đói là có, ngon là mê!</Text>

      <View style={styles.buttonContainer}>
        {/* Nút bắt đầu -> Menu */}
        <TouchableOpacity
          style={styles.startButton}
          onPress={() => router.replace("/menu")}
        >
          <Text style={styles.buttonText}>Bắt đầu</Text>
        </TouchableOpacity>

        {/* Nút đăng ký -> Signup */}
        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={() => router.push("/signup")}
        >
          <Text style={styles.secondaryButtonText}>Đăng ký</Text>
        </TouchableOpacity>

        {/* Nút đăng nhập -> Login */}
        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={() => router.push("/login")}
        >
          <Text style={styles.secondaryButtonText}>Đăng nhập</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#d32f2f",
    marginBottom: 10,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 18,
    color: "#666",
    marginBottom: 40,
    textAlign: "center",
  },
  buttonContainer: {
    width: "100%",
    maxWidth: 300,
  },
  startButton: {
    backgroundColor: "#d32f2f",
    padding: 15,
    borderRadius: 8,
    marginBottom: 15,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  secondaryButton: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: "#d32f2f",
    alignItems: "center",
    marginBottom: 10,
  },
  buttonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
  },
  secondaryButtonText: {
    color: "#d32f2f",
    fontSize: 18,
    fontWeight: "600",
  },
});
