import React, { useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useFocusEffect } from 'expo-router';
import { getFavorites, removeFavorite } from '../favoritesState';

export default function FavoritesScreen() {
  const [favoriteItems, setFavoriteItems] = useState([]);
  const router = useRouter();

  useFocusEffect(
    React.useCallback(() => {
      const items = getFavorites();
      setFavoriteItems(items);
    }, [])
  );

  const handleBack = () => {
    router.back();
  };

  const handleRemoveFavorite = (id) => {
    removeFavorite(id);
    setFavoriteItems(getFavorites()); // Update state after removal
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <Image source={imageMap[item.imagePath] || require('../assets/images/R.jpg')} style={styles.foodImage} />
      <Text style={styles.foodName}>{item.name}</Text>
      <View style={styles.foodInfo}>
        <Text style={{ fontSize: 14 }}>{item.rating} ⭐</Text>
        <TouchableOpacity onPress={() => handleRemoveFavorite(item.id)}>
          <Ionicons name="trash-outline" size={16} color="red" />
        </TouchableOpacity>
      </View>
    </View>
  );

  const imageMap = {
    '../assets/images/burger.jpg': require('../assets/images/burger.jpg'),
    '../assets/images/fries.jpg': require('../assets/images/fries.jpg'),
    '../assets/images/rice.jpg': require('../assets/images/rice.jpg'),
    '../assets/images/bread.jpg': require('../assets/images/bread.jpg'),
    '../assets/images/soda.jpg': require('../assets/images/bia.jpg'),
    '../assets/images/icetea.jpg': require('../assets/images/tra.jpg'),
    '../assets/images/lemonade.jpg': require('../assets/images/chanh.jpg'),
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.title}>Món Ăn Yêu Thích</Text>
      </View>
      <FlatList
        data={favoriteItems}
        keyExtractor={(item) => item.id}
        numColumns={2}
        contentContainerStyle={{ padding: 15 }}
        columnWrapperStyle={{ justifyContent: 'space-between' }}
        renderItem={renderItem}
        ListEmptyComponent={<Text style={styles.emptyText}>Chưa có món ăn yêu thích!</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: {
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 50,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  backButton: { padding: 5 },
  title: { fontSize: 20, fontWeight: 'bold', marginLeft: 10 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 15,
    marginBottom: 15,
    padding: 10,
    alignItems: 'center',
    width: '48%',
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 5,
  },
  foodImage: {
    width: 80,
    height: 80,
    resizeMode: 'contain',
  },
  foodName: {
    marginTop: 10,
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    textAlign: 'center',
  },
  foodInfo: {
    marginTop: 5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  emptyText: {
    textAlign: 'center',
    color: '#666',
    marginTop: 20,
  },
});