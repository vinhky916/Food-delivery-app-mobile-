import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, ScrollView, FlatList } from 'react-native';
import { getAuth, signOut } from 'firebase/auth';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { getOrders } from '../orderData'; // Import getOrders to fetch order history

export default function ProfileScreen() {
  const [userName, setUserName] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [orders, setOrders] = useState([]); // State for storing orders
  const router = useRouter();

  useEffect(() => {
    const auth = getAuth();
    const user = auth.currentUser;
    if (user) {
      setUserName(user.displayName || '');
      setEmail(user.email || '');
      setAddress('193A, Bình Hưng Hòa');
    }

    // Fetch orders from orderData (using AsyncStorage)
    const fetchOrders = async () => {
      const fetchedOrders = await getOrders();
      setOrders(fetchedOrders || []);
    };
    fetchOrders();
  }, []);

  const handleLogout = async () => {
    const auth = getAuth();
    try {
      await signOut(auth);
      alert('Bạn đã đăng xuất!');
      router.replace('/login');
    } catch (error) {
      console.log('Logout error:', error);
    }
  };

  const handleBack = () => {
    router.back(); // Quay lại trang trước (MenuScreen)
  };

  const handleGoToCart = () => {
    router.push('/CartScreen'); // Chuyển sang trang CartScreen dù giỏ hàng rỗng
  };

  const handleGoToOrderHistory = () => {
    router.push('/orderHistory'); // Chuyển sang trang OrderHistoryScreen
  };

  const renderOrderItem = ({ item }) => (
    <View style={styles.orderItem}>
      <Text style={styles.orderDate}>
        Ngày đặt: {new Date(item.timestamp).toLocaleDateString()} {new Date(item.timestamp).toLocaleTimeString()}
      </Text>
      <Text style={styles.orderTotal}>
        Tổng: {item.total.toLocaleString()} đ
      </Text>
      <Text style={styles.orderStatus}>Trạng thái: {item.status || 'Đã xử lý'}</Text>
    </View>
  );

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <View style={styles.avatar} />
      </View>

      <View style={styles.form}>
        <Text style={styles.label}>Họ tên</Text>
        <TextInput
          style={styles.input}
          value={userName}
          editable={false}
        />

        <Text style={styles.label}>Email</Text>
        <TextInput
          style={styles.input}
          value={email}
          editable={false}
        />

        <Text style={styles.label}>Địa chỉ</Text>
        <TextInput
          style={styles.input}
          value={address}
          editable={false}
        />

        <Text style={styles.label}>Mật khẩu</Text>
        <View style={styles.passwordField}>
          <TextInput
            style={{ flex: 1 }}
            value="••••••••"
            editable={false}
            secureTextEntry
          />
          <Ionicons name="lock-closed-outline" size={20} color="#999" />
        </View>

        <TouchableOpacity style={styles.listItem} onPress={handleGoToCart}>
          <Text style={styles.listItemText}>Giỏ hàng</Text>
          <Ionicons name="chevron-forward" size={20} color="#999" />
        </TouchableOpacity>

        <View style={styles.orderHistorySection}>
          <Text style={styles.sectionTitle}>Lịch sử đặt hàng gần đây</Text>
          {orders.length === 0 ? (
            <Text style={styles.noOrdersText}>Chưa có đơn hàng nào!</Text>
          ) : (
            <FlatList
              data={orders.slice(0, 3)} // Show only the latest 3 orders for brevity
              renderItem={renderOrderItem}
              keyExtractor={(item) => item.id}
              scrollEnabled={false} // Disable FlatList scrolling (ScrollView handles it)
            />
          )}
          <TouchableOpacity style={styles.viewAllButton} onPress={handleGoToOrderHistory}>
            <Text style={styles.viewAllButtonText}>Xem tất cả lịch sử đặt</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.buttonRow}>
          <TouchableOpacity style={styles.editButton}>
            <Text style={styles.editButtonText}>Sửa hồ sơ</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Ionicons name="exit-outline" size={20} color="#d32f2f" />
            <Text style={styles.logoutButtonText}>Đăng xuất</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: {
    height: 180,
    backgroundColor: '#FF2E63',
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 20,
    paddingTop: 20,
  },
  backButton: {
    position: 'absolute',
    top: 20,
    left: 20,
    padding: 5,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 20,
    backgroundColor: '#ccc',
  },
  form: {
    padding: 20,
  },
  label: {
    marginTop: 12,
    marginBottom: 4,
    fontSize: 14,
    color: '#444',
  },
  input: {
    backgroundColor: '#f5f5f5',
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  passwordField: {
    backgroundColor: '#f5f5f5',
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#ddd',
    flexDirection: 'row',
    alignItems: 'center',
  },
  listItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 30,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  listItemText: {
    fontSize: 16,
    color: '#333',
  },
  orderHistorySection: {
    marginTop: 30,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  orderItem: {
    backgroundColor: '#f9f9f9',
    borderRadius: 10,
    padding: 10,
    marginBottom: 10,
  },
  orderDate: {
    fontSize: 14,
    color: '#666',
  },
  orderTotal: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#d32f2f',
    marginTop: 5,
  },
  orderStatus: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
  },
  noOrdersText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 10,
  },
  viewAllButton: {
    alignItems: 'center',
    marginTop: 10,
  },
  viewAllButtonText: {
    fontSize: 16,
    color: '#007AFF',
  },
  buttonRow: {
    flexDirection: 'row',
    marginTop: 30,
    justifyContent: 'space-between',
  },
  editButton: {
    backgroundColor: '#3c1e1e',
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 10,
  },
  editButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  logoutButton: {
    borderColor: '#d32f2f',
    borderWidth: 2,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 10,
  },
  logoutButtonText: {
    color: '#d32f2f',
    fontWeight: '600',
    fontSize: 16,
    marginLeft: 8,
  },
});