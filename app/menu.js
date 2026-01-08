import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Image,
  TouchableOpacity,
  FlatList,
  Animated,
} from "react-native";
import { Ionicons, Entypo, AntDesign } from "@expo/vector-icons";
import { auth } from "../firebaseConfig";
import { useRouter } from "expo-router";
import { getCartItems, updateCart } from "../cartState";
import { addFavorite, getFavorites, removeFavorite } from "../favoritesState";

const categories = [];

const foods = [
  {
    id: "1",
    name: "Hamburger",
    rating: 4.8,
    imagePath: "../assets/images/burger.jpg",
    price: 50000,
    desc: "Delicious beef hamburger with fresh lettuce and tomato.",
  },
  {
    id: "2",
    name: "Khoai tây chiên",
    rating: 4.8,
    imagePath: "../assets/images/fries.jpg",
    price: 20000,
    desc: "Crispy golden fries, perfectly salted.",
  },
  {
    id: "3",
    name: "Cơm tấm Phúc Lộc Thọ",
    rating: 4.8,
    imagePath: "../assets/images/rice.jpg",
    price: 35000,
    desc: "Traditional Vietnamese broken rice with grilled pork.",
  },
  {
    id: "4",
    name: "Bánh mì Huỳnh Hoa",
    rating: 4.8,
    imagePath: "../assets/images/bread.jpg",
    price: 30000,
    desc: "Famous Saigon-style bánh mì with pate and pork.",
  },
  {
    id: "5",
    name: "Bia Tiger",
    rating: 4.5,
    imagePath: "../assets/images/soda.jpg",
    price: 15000,
    desc: "Refreshing carbonated soft drink.",
  },
  {
    id: "6",
    name: "Trà đá",
    rating: 4.6,
    imagePath: "../assets/images/icetea.jpg",
    price: 10000,
    desc: "Cool and refreshing iced tea.",
  },
  {
    id: "7",
    name: "Trà chanh",
    rating: 4.7,
    imagePath: "../assets/images/lemonade.jpg",
    price: 12000,
    desc: "Freshly squeezed lemonade with a tangy taste.",
  },
];

const imageMap = {
  "../assets/images/burger.jpg": require("../assets/images/burger.jpg"),
  "../assets/images/fries.jpg": require("../assets/images/fries.jpg"),
  "../assets/images/rice.jpg": require("../assets/images/rice.jpg"),
  "../assets/images/bread.jpg": require("../assets/images/bread.jpg"),
  "../assets/images/soda.jpg": require("../assets/images/bia.jpg"),
  "../assets/images/icetea.jpg": require("../assets/images/tra.jpg"),
  "../assets/images/lemonade.jpg": require("../assets/images/chanh.jpg"),
};

export default function MenuScreen() {
  const [selectedCategory, setSelectedCategory] = useState("");
  const [userName, setUserName] = useState("");
  const [cartItems, setCartItems] = useState([]);
  const [favoriteItems, setFavoriteItems] = useState([]);
  const [heartScales, setHeartScales] = useState({});
  const [searchText, setSearchText] = useState("");
  const router = useRouter();
  const user = auth.currentUser;

  useEffect(() => {
    console.log("Auth instance:", auth);
    if (user) {
      const email = user.email || "";
      const nameFromEmail = email.split("@")[0];
      setUserName(nameFromEmail);
    }
    setCartItems(getCartItems());
    setFavoriteItems(getFavorites());
    const scales = {};
    foods.forEach((item) => {
      scales[item.id] = new Animated.Value(1);
    });
    setHeartScales(scales);
  }, [user]);

  const handleBack = () => {
    const updatedCart = getCartItems();
    updateCart(updatedCart);
    router.back();
  };

  const handleFilter = () => {
    console.log("Filtering by:", selectedCategory);
  };

  const handleLike = (item) => {
    const isFavorite = favoriteItems.some((fav) => fav.id === item.id);
    Animated.sequence([
      Animated.spring(heartScales[item.id], {
        toValue: 1.3,
        friction: 3,
        useNativeDriver: true,
      }),
      Animated.spring(heartScales[item.id], {
        toValue: 1,
        friction: 3,
        useNativeDriver: true,
      }),
    ]).start();

    if (isFavorite) {
      removeFavorite(item.id);
      console.log("Removed from favorites:", item.name);
    } else {
      addFavorite({ ...item, isLiked: true });
      console.log("Added to favorites:", item.name);
    }
    setFavoriteItems(getFavorites());
  };

  const handleFavoritesNavigation = () => {
    console.log("Navigating to Favorites from tabBar");
    router.push("/favorites");
  };

  const handleMessagesNavigation = () => {
    if (!user) {
      console.log("User not authenticated, redirecting to login");
      router.push("/login");
      return;
    }
    console.log("Navigating to MessagesScreen from tabBar");
    router.push("/messages");
  };

  const filteredFoods = foods.filter((item) =>
    item.name.toLowerCase().includes(searchText.toLowerCase())
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        <View>
          <Text style={styles.logo}>Chóp Chép</Text>
          <Text style={styles.slogan}>Đói là có, ngon là mê!</Text>
        </View>
        <View style={{ alignItems: "center" }}>
          <TouchableOpacity style={styles.avatar}>
            <Ionicons name="person-circle" size={40} color="#ccc" />
          </TouchableOpacity>
          <Text style={styles.userName}>{userName}</Text>
        </View>
      </View>

      <View style={styles.searchBox}>
        <Ionicons
          name="search"
          size={20}
          color="#999"
          style={{ marginHorizontal: 8 }}
        />
        <TextInput
          placeholder="Tìm kiếm"
          style={{ flex: 1, fontSize: 16 }}
          value={searchText}
          onChangeText={setSearchText}
        />
        <TouchableOpacity onPress={handleFilter}>
          <Entypo name="filter" size={24} color="#D62828" />
        </TouchableOpacity>
      </View>

      <FlatList
        data={filteredFoods}
        keyExtractor={(item) => item.id}
        numColumns={2}
        contentContainerStyle={{ padding: 15 }}
        columnWrapperStyle={{ justifyContent: "space-between" }}
        renderItem={({ item }) => {
          const isFavorite = favoriteItems.some((fav) => fav.id === item.id);
          return (
            <TouchableOpacity
              style={styles.card}
              onPress={() =>
                router.push({
                  pathname: "/ProductDetailScreen",
                  params: {
                    name: item.name,
                    rating: item.rating,
                    imagePath: item.imagePath,
                    price: item.price,
                    desc: item.desc,
                  },
                })
              }
            >
              <Image
                source={
                  imageMap[item.imagePath] || require("../assets/images/R.jpg")
                }
                style={styles.foodImage}
              />
              <Text style={styles.foodName}>{item.name}</Text>
              <View style={styles.foodInfo}>
                <Text style={{ fontSize: 14 }}>{item.rating} ⭐</Text>
                <TouchableOpacity onPress={() => handleLike(item)}>
                  <Animated.View
                    style={{
                      transform: [{ scale: heartScales[item.id] || 1 }],
                    }}
                  >
                    <AntDesign
                      name={isFavorite ? "heart" : "hearto"}
                      size={16}
                      color={isFavorite ? "red" : "red"}
                    />
                  </Animated.View>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          );
        }}
      />

      <View style={styles.tabBar}>
        <TouchableOpacity
          onPress={() => router.push("/CartScreen")}
          style={styles.cartButton}
        >
          <Ionicons name="cart-outline" size={28} color="#fff" />
          {cartItems.length > 0 && (
            <View style={styles.cartBadge}>
              <Text style={styles.cartBadgeText}>{cartItems.length}</Text>
            </View>
          )}
        </TouchableOpacity>
        <TouchableOpacity onPress={handleFavoritesNavigation}>
          <AntDesign name="hearto" size={26} color="#fff" />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => router.push("/menu")}
        >
          <Ionicons name="home" size={32} color="#fff" />
        </TouchableOpacity>
        <TouchableOpacity onPress={handleMessagesNavigation} style={styles.iconContainer}>
          <Ionicons name="chatbubble-outline" size={28} color="#fff" style={styles.chatIcon} />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => router.push("/profile")}>
          <Ionicons name="person-outline" size={28} color="#fff" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  header: {
    marginTop: 50,
    paddingHorizontal: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  backButton: { padding: 5 },
  logo: { fontSize: 24, fontWeight: "bold", color: "#000" },
  slogan: { fontSize: 14, color: "#555" },
  avatar: {
    width: 45,
    height: 45,
    borderRadius: 12,
    backgroundColor: "#eee",
    justifyContent: "center",
    alignItems: "center",
  },
  userName: {
    marginTop: 4,
    fontSize: 12,
    color: "#333",
    textAlign: "center",
  },
  searchBox: {
    marginTop: 15,
    marginHorizontal: 15,
    backgroundColor: "#fff",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    borderRadius: 15,
    elevation: 5,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 5,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 15,
    marginBottom: 15,
    padding: 10,
    alignItems: "center",
    width: "48%",
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 5,
  },
  foodImage: {
    width: 80,
    height: 80,
    resizeMode: "contain",
  },
  foodName: {
    marginTop: 10,
    fontSize: 16,
    fontWeight: "500",
    color: "#333",
    textAlign: "center",
  },
  foodInfo: {
    marginTop: 5,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
  },
  tabBar: {
    height: 70,
    backgroundColor: "#D62828",
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
  },
  addButton: {
    width: 60,
    height: 60,
    backgroundColor: "#D62828",
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 30,
    elevation: 5,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 6,
  },
  cartButton: {
    position: "relative",
  },
  cartBadge: {
    position: "absolute",
    right: -10,
    top: -5,
    backgroundColor: "#fff",
    borderRadius: 10,
    width: 20,
    height: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  cartBadgeText: {
    color: "#D62828",
    fontSize: 12,
    fontWeight: "bold",
  },
  iconContainer: {
    backgroundColor: "#FF4040", // Slightly lighter red for emphasis
    borderRadius: 15,
    padding: 8,
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
  },
  chatIcon: {
    color: "#fff",
  },
});