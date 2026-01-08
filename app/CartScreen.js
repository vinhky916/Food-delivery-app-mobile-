import React, { useState } from 'react';
import { View, Text, StyleSheet, Image, FlatList, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useFocusEffect } from 'expo-router';
import { getCartItems, removeFromCart, updateCart } from '../cartState';
import { useCallback } from 'react';

// Map image paths to require statements for dynamic image loading
const imageMap = {
  '../assets/images/burger.jpg': require('../assets/images/burger.jpg'),
  '../assets/images/fries.jpg': require('../assets/images/fries.jpg'),
  '../assets/images/rice.jpg': require('../assets/images/rice.jpg'),
  '../assets/images/bread.jpg': require('../assets/images/bread.jpg'),
  '../assets/images/soda.jpg': require('../assets/images/bia.jpg'),
  '../assets/images/icetea.jpg': require('../assets/images/tra.jpg'),
  '../assets/images/lemonade.jpg': require('../assets/images/chanh.jpg'),
};

export default function CartScreen() {
  const [cartItems, setCartItems] = useState(getCartItems());
  const [isEditing, setIsEditing] = useState(false);
  const router = useRouter();

  useFocusEffect(
    useCallback(() => {
      const updatedCartItems = getCartItems();
      console.log('Cart items updated:', updatedCartItems);
      setCartItems(updatedCartItems);
    }, [])
  );

  const handleRemoveFromCart = (index) => {
    removeFromCart(index);
    const updatedCart = getCartItems();
    setCartItems(updatedCart);
    updateCart(updatedCart);
  };

  const handleManageItem = (item, index) => {
    router.push({
      pathname: '/ProductDetailScreen',
      params: {
        name: item.name,
        rating: item.rating,
        imagePath: item.imagePath,
        price: item.price.toString(),
        desc: item.desc,
        quantity: item.quantity.toString(),
        editIndex: index.toString(),
      },
    });
  };

  const handleBack = () => {
    const updatedCart = getCartItems();
    updateCart(updatedCart);
    router.back();
  };

  const handleCheckout = () => {
    router.push({
      pathname: '/CheckoutScreen',
      params: { cartItems: JSON.stringify(cartItems) },
    });
  };

  const getImageSource = (imagePath) => {
    return imageMap[imagePath] || require('../assets/images/R.jpg');
  };

  const totalPrice = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  if (cartItems.length === 0) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={handleBack} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#000" />
          </TouchableOpacity>
          <Text style={styles.title}>Giỏ hàng của tôi</Text>
          <TouchableOpacity
            style={styles.manageButton}
            onPress={() => setIsEditing(!isEditing)}
          >
            <Text style={styles.manageButtonText}>
              {isEditing ? 'Xong' : 'Quản lý'}
            </Text>
          </TouchableOpacity>
        </View>
        <View style={styles.emptyContainer}>
          <Image
            source={require('../assets/images/R.jpg')}
            style={styles.emptyImage}
            resizeMode="contain"
          />
          <Text style={styles.emptyMessage}>Đã đến lúc lắp đầy giỏ hàng rồi!</Text>
          <Text style={styles.emptySubMessage}>Hãy để chúng tôi gợi ý cho bạn.</Text>
          <TouchableOpacity
            style={styles.exploreButton}
            onPress={() => router.push('/menu')}
          >
            <Text style={styles.exploreButtonText}>Khám phá ngay</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.title}>Giỏ hàng của tôi</Text>
        <TouchableOpacity
          style={styles.manageButton}
          onPress={() => setIsEditing(!isEditing)}
        >
          <Text style={styles.manageButtonText}>
            {isEditing ? 'Xong' : 'Quản lý'}
          </Text>
        </TouchableOpacity>
      </View>
      <FlatList
        data={cartItems}
        keyExtractor={(item, index) => index.toString()}
        renderItem={({ item, index }) => (
          <View style={styles.cartItem}>
            <Image
              source={getImageSource(item.imagePath)}
              style={styles.itemImage}
              resizeMode="contain"
            />
            <View style={styles.itemDetails}>
              <Text style={styles.itemName}>{item.name}</Text>
              <Text style={styles.itemPrice}>
                {(item.price * item.quantity).toLocaleString()} đ
              </Text>
              <Text style={styles.itemQuantity}>Số lượng: {item.quantity}</Text>
            </View>
            {isEditing && (
              <View style={styles.editButtons}>
                <TouchableOpacity
                  style={styles.editButton}
                  onPress={() => handleManageItem(item, index)}
                >
                  <Text style={styles.editButtonText}>Sửa</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => handleRemoveFromCart(index)}
                >
                  <Ionicons name="trash-outline" size={24} color="#d32f2f" />
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}
      />
      <View style={styles.footer}>
        <Text style={styles.totalText}>Tổng cộng: {totalPrice.toLocaleString()} đ</Text>
        <TouchableOpacity style={styles.checkoutButton} onPress={handleCheckout}>
          <Text style={styles.checkoutText}>Thanh toán</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 20 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  backButton: {
    padding: 5,
  },
  title: { fontSize: 24, fontWeight: 'bold', textAlign: 'center', flex: 1 },
  manageButton: {
    padding: 5,
  },
  manageButtonText: { fontSize: 16, color: '#007AFF' },
  cartItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f9f9f9',
    borderRadius: 10,
    padding: 10,
    marginBottom: 10,
  },
  itemImage: { width: 60, height: 60, marginRight: 10 },
  itemDetails: { flex: 1 },
  itemName: { fontSize: 16, fontWeight: '500' },
  itemPrice: { fontSize: 14, color: '#d32f2f', marginTop: 5 },
  itemQuantity: { fontSize: 14, color: '#666', marginTop: 5 },
  editButtons: { flexDirection: 'column', alignItems: 'center' },
  editButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 5,
    marginBottom: 5,
  },
  editButtonText: { color: '#fff', fontSize: 14 },
  deleteButton: { padding: 5 },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 20,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  totalText: { fontSize: 18, fontWeight: 'bold' },
  checkoutButton: {
    backgroundColor: '#d32f2f',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  checkoutText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  emptyImage: { width: 100, height: 100 },
  emptyMessage: { fontSize: 18, fontWeight: 'bold', marginTop: 20, textAlign: 'center' },
  emptySubMessage: { fontSize: 14, color: '#666', marginTop: 10, textAlign: 'center' },
  exploreButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginTop: 20,
  },
  exploreButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});