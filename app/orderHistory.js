import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { db, auth } from '../firebaseConfig';
import { collection, getDocs } from 'firebase/firestore';
import { useCallback } from 'react';

export default function OrderHistoryScreen() {
  const router = useRouter();
  const [orders, setOrders] = useState([]);
  const [otherData, setOtherData] = useState([]);

  const fetchOrders = async () => {
    const user = auth.currentUser;
    if (user) {
      // Lấy dữ liệu từ orders
      const ordersSnapshot = await getDocs(collection(db, `users/${user.uid}/orders`));
      const fetchedOrders = ordersSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      // Sắp xếp theo timestamp giảm dần (mới nhất trước)
      fetchedOrders.sort((a, b) => b.timestamp - a.timestamp);
      setOrders(fetchedOrders);

      // Lấy dữ liệu từ other
      const otherSnapshot = await getDocs(collection(db, `users/${user.uid}/other`));
      const fetchedOther = otherSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      fetchedOther.sort((a, b) => b.timestamp - a.timestamp);
      setOtherData(fetchedOther);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchOrders();
    }, [])
  );

  const handleBack = () => {
    router.back();
  };

  const renderOrderItem = ({ item }) => (
    <View style={styles.orderItem}>
      <Text style={styles.orderDate}>
        Ngày đặt: {new Date(item.timestamp).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}
      </Text>
      <Text style={styles.userId}>User ID: {item.userId}</Text>
      <FlatList
        data={item.items}
        renderItem={({ item: orderItem }) => (
          <View style={styles.orderDetail}>
            <Text style={styles.itemName}>{orderItem.name}</Text>
            <Text style={styles.itemQuantity}>Số lượng: {orderItem.quantity}</Text>
            <Text style={styles.itemPrice}>
              {orderItem.price.toLocaleString()} đ x {orderItem.quantity} = {(orderItem.price * orderItem.quantity).toLocaleString()} đ
            </Text>
          </View>
        )}
        keyExtractor={(item, index) => index.toString()}
      />
      <Text style={styles.orderTotal}>Tổng: {item.total.toLocaleString()} đ</Text>
      <Text style={styles.orderStatus}>Trạng thái: {item.status}</Text>
    </View>
  );

  const renderOtherItem = ({ item }) => (
    <View style={styles.otherItem}>
      <Text style={styles.otherDate}>Ngày: {item.realTime}</Text>
      <Text style={styles.otherText}>User ID: {item.userId}</Text>
      <Text style={styles.otherText}>Tổng giá: {item.totalPrice.toLocaleString()} đ</Text>
      <Text style={styles.otherText}>Tổng số lượng: {item.totalQuantity}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Lịch sử đặt</Text>
      </View>

      {orders.length === 0 && otherData.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyMessage}>Chưa có đơn hàng nào!</Text>
          <TouchableOpacity style={styles.exploreButton} onPress={() => router.push('/menu')}>
            <Text style={styles.exploreButtonText}>Đặt món ngay</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <Text style={styles.sectionTitle}>Lịch sử đơn hàng</Text>
          <FlatList
            data={orders}
            renderItem={renderOrderItem}
            keyExtractor={item => item.id}
            contentContainerStyle={styles.listContent}
          />
          <Text style={styles.sectionTitle}>Thông tin khác</Text>
          <FlatList
            data={otherData}
            renderItem={renderOtherItem}
            keyExtractor={item => item.id}
            contentContainerStyle={styles.listContent}
          />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 20 },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  backButton: { padding: 5 },
  headerTitle: { fontSize: 20, fontWeight: 'bold', flex: 1, textAlign: 'center' },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginVertical: 10 },
  orderItem: { backgroundColor: '#f9f9f9', borderRadius: 10, padding: 15, marginBottom: 15, elevation: 2 },
  orderDate: { fontSize: 14, color: '#666', marginBottom: 5 },
  userId: { fontSize: 14, color: '#666', marginBottom: 10 },
  orderDetail: { padding: 10, borderBottomWidth: 1, borderBottomColor: '#eee' },
  itemName: { fontSize: 16, fontWeight: '500' },
  itemQuantity: { fontSize: 14, color: '#666' },
  itemPrice: { fontSize: 14, color: '#d32f2f' },
  orderTotal: { fontSize: 16, fontWeight: 'bold', color: '#d32f2f', textAlign: 'right', marginTop: 10 },
  orderStatus: { fontSize: 14, color: '#666', marginTop: 5 },
  otherItem: { backgroundColor: '#f0f0f0', borderRadius: 10, padding: 15, marginBottom: 15, elevation: 2 },
  otherDate: { fontSize: 14, color: '#666', marginBottom: 5 },
  otherText: { fontSize: 14, color: '#333', marginBottom: 5 },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyMessage: { fontSize: 18, fontWeight: 'bold', color: '#666' },
  exploreButton: { backgroundColor: '#FF2E63', paddingVertical: 10, paddingHorizontal: 20, borderRadius: 8, marginTop: 20 },
  exploreButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  listContent: { paddingBottom: 20 },
});