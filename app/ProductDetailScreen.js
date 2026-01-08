import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { addToCart, getCartItems, updateCart } from '../cartState';
import { Ionicons } from '@expo/vector-icons';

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

export default function ProductDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { name, rating, imagePath, price, desc, quantity, editIndex } = params || {};

  const [localQuantity, setLocalQuantity] = React.useState(parseInt(quantity) || 1);

  const increaseQuantity = () => setLocalQuantity(prev => prev + 1);
  const decreaseQuantity = () => setLocalQuantity(prev => (prev > 1 ? prev - 1 : 1));

  const getImageSource = () => {
    return imageMap[imagePath] || require('../assets/images/R.jpg');
  };
  
  const handleAddToCart = () => {
    const item = {
      name: name || 'Hamburger',
      rating: rating || '4.8',
      imagePath: imagePath || '../assets/images/R.jpg',
      price: parseInt(price) || 50000,
      desc: desc || 'Delicious beef hamburger with fresh lettuce and tomato.',
      quantity: localQuantity,
    };
    console.log('Adding/Updating item to cart:', item);

    if (editIndex !== undefined) {
      // Nếu đang chỉnh sửa, xóa món cũ và thêm món mới
      const cart = getCartItems();
      cart.splice(parseInt(editIndex), 1);
      updateCart(cart); // Cập nhật toàn cục
      addToCart(item); // Thêm món đã chỉnh sửa
    } else {
      addToCart(item); // Thêm món mới
    }
    router.push('/CartScreen');
  };

  const handleBack = () => {
    const updatedCart = getCartItems(); // Lấy trạng thái mới nhất trước khi lùi
    updateCart(updatedCart); // Đảm bảo trạng thái được cập nhật
    router.back();
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
      </View>
      <Image source={getImageSource()} style={styles.image} resizeMode="contain" />
      <Text style={styles.title}>{name || 'Tên món'}</Text>
      <Text style={styles.rating}>⭐ {rating || 0} – 26 phút</Text>
      <Text style={styles.desc}>{desc || 'Mô tả đang cập nhật'}</Text>

      <View style={styles.quantityContainer}>
        <Text>Số lượng</Text>
        <View style={styles.quantityButtons}>
          <TouchableOpacity onPress={decreaseQuantity} style={styles.btn}>
            <Text style={styles.btnText}>-</Text>
          </TouchableOpacity>
          <Text style={styles.qtyText}>{localQuantity}</Text>
          <TouchableOpacity onPress={increaseQuantity} style={styles.btn}>
            <Text style={styles.btnText}>+</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.bottom}>
        <TouchableOpacity style={styles.priceBtn}>
          <Text style={styles.priceText}>
            {(parseInt(price) * localQuantity || 0).toLocaleString()} đ
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.addBtn} onPress={handleAddToCart}>
          <Text style={styles.addText}>
            {editIndex !== undefined ? 'Lưu thay đổi' : 'Thêm vào giỏ hàng'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, flex: 1, backgroundColor: '#fff' },
  header: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    marginBottom: 10,
  },
  backButton: {
    padding: 5,
  },
  image: { width: '100%', height: 200, marginBottom: 20 },
  title: { fontSize: 24, fontWeight: 'bold' },
  rating: { marginTop: 5, color: '#666' },
  desc: { marginTop: 10, fontSize: 16 },
  quantityContainer: { marginTop: 20 },
  quantityButtons: { flexDirection: 'row', alignItems: 'center', marginTop: 10 },
  btn: { backgroundColor: '#ff4444', padding: 10, borderRadius: 8 },
  btnText: { color: '#fff', fontSize: 18 },
  qtyText: { marginHorizontal: 20, fontSize: 18 },
  bottom: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 30 },
  priceBtn: {
    backgroundColor: '#ff4444',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  priceText: { color: '#fff', fontSize: 18 },
  addBtn: {
    backgroundColor: '#333',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  addText: { color: '#fff', fontSize: 18 },
});