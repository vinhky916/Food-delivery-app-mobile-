import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Modal, Alert, TextInput } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { getCartItems, updateCart } from '../cartState';
import { addOrder, getOrders } from '../orderData';
import { db, auth } from '../firebaseConfig';
import { collection, addDoc } from 'firebase/firestore';

export default function CheckoutScreen() {
  const router = useRouter();
  const { cartItems: initialCartItems } = useLocalSearchParams();
  const [cart, setCart] = useState([]);
  const [selectedItems, setSelectedItems] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [cardNumber, setCardNumber] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [cvv, setCvv] = useState('');
  const [savedCard, setSavedCard] = useState(null);

  useEffect(() => {
    console.log('Initial cart items:', initialCartItems);
    const parsedCart = initialCartItems ? JSON.parse(initialCartItems) : getCartItems();
    setCart(parsedCart);
    setSelectedItems(parsedCart.map(() => true));
  }, [initialCartItems]);

  useEffect(() => {
    console.log('Modal visibility changed:', modalVisible);
  }, [modalVisible]);

  const handleBack = () => {
    console.log('Navigating back');
    router.back();
  };

  const toggleItemSelection = (index) => {
    const newSelectedItems = [...selectedItems];
    newSelectedItems[index] = !newSelectedItems[index];
    setSelectedItems(newSelectedItems);
    console.log('Selected items:', newSelectedItems);
  };

  const calculateTotal = () => {
    const total = cart
      .filter((_, index) => selectedItems[index])
      .reduce((sum, item) => sum + item.price * item.quantity, 0);
    console.log('Calculated total:', total);
    return total;
  };

  const calculateTotalQuantity = () => {
    const totalQuantity = cart
      .filter((_, index) => selectedItems[index])
      .reduce((sum, item) => sum + item.quantity, 0);
    console.log('Calculated total quantity:', totalQuantity);
    return totalQuantity;
  };

  const validateOrderData = (order) => {
    console.log('Validating order data:', order);
    if (typeof order.timestamp !== 'number' || order.timestamp <= 0) {
      throw new Error('Timestamp phải là một số dương (Unix timestamp).');
    }
    if (typeof order.total !== 'number' || order.total < 0) {
      throw new Error('Tổng giá tiền phải là một số không âm.');
    }
    if (!Array.isArray(order.items)) {
      throw new Error('Items phải là một mảng.');
    }
    order.items.forEach((item, index) => {
      if (typeof item.name !== 'string' || item.name.trim() === '') {
        throw new Error(`Tên món tại vị trí ${index} phải là một chuỗi không rỗng.`);
      }
      if (typeof item.quantity !== 'number' || !Number.isInteger(item.quantity) || item.quantity <= 0) {
        throw new Error(`Số lượng tại vị trí ${index} phải là một số nguyên dương.`);
      }
      if (typeof item.price !== 'number' || item.price <= 0) {
        throw new Error(`Giá tại vị trí ${index} phải là một số dương.`);
      }
    });
    if (order.status !== 'Đã xử lý') {
      throw new Error('Trạng thái phải là "Đã xử lý".');
    }
    if (typeof order.userId !== 'string' || order.userId.trim() === '') {
      throw new Error('UserId phải là một chuỗi không rỗng.');
    }
    if (typeof order.realTime !== 'string' || order.realTime.trim() === '') {
      throw new Error('realTime phải là một chuỗi không rỗng.');
    }
  };

  const handleCheckout = async () => {
    console.log('Starting checkout process...');

    if (!selectedItems.some(selected => selected)) {
      console.log('No items selected');
      Alert.alert('Lỗi', 'Vui lòng chọn ít nhất một món để thanh toán!');
      return;
    }

    if (paymentMethod === 'card' && !savedCard && (!cardNumber || !expiryDate || !cvv)) {
      console.log('Invalid card details');
      Alert.alert('Lỗi', 'Vui lòng nhập đầy đủ thông tin thẻ!');
      return;
    }

    const user = auth.currentUser;
    console.log('Current user:', user ? user.uid : 'Not authenticated');
    if (!user || !user.uid) {
      console.log('User not authenticated or UID missing');
      Alert.alert('Lỗi', 'Vui lòng đăng nhập để đặt hàng!');
      return;
    }

    const timestamp = Date.now();
    const realTime = new Date(timestamp).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });

    const order = {
      id: timestamp.toString(),
      userId: user.uid,
      items: cart.filter((_, index) => selectedItems[index]),
      total: calculateTotal(),
      timestamp: timestamp,
      realTime: realTime,
      status: 'Đã xử lý',
      payment: {
        method: paymentMethod,
        cardDetails: paymentMethod === 'card' ? {
          cardNumber: savedCard ? savedCard.cardNumber : cardNumber,
          expiryDate: savedCard ? savedCard.expiryDate : expiryDate,
          cvv: savedCard ? savedCard.cvv : cvv,
        } : null,
      },
    };
    console.log('Created order:', order);

    try {
      validateOrderData(order);

      console.log('Saving order locally...');
      await addOrder(order);
      console.log('Order saved locally:', order);
      console.log('All orders:', await getOrders());

      console.log('Uploading to Firestore under user orders...');
      await addDoc(collection(db, `users/${user.uid}/orders`), {
        orderId: order.id,
        userId: order.userId,
        timestamp: order.timestamp,
        realTime: order.realTime,
        total: order.total,
        items: order.items.map(item => ({
          name: item.name,
          quantity: item.quantity,
          price: item.price,
        })),
        status: order.status,
      });
      console.log('Order uploaded to Firestore under user');

      console.log('Uploading to Firestore under other...');
      await addDoc(collection(db, `users/${user.uid}/other`), {
        userId: order.userId,
        totalPrice: order.total,
        totalQuantity: calculateTotalQuantity(),
        realTime: order.realTime,
        timestamp: order.timestamp,
      });
      console.log('Data uploaded to Firestore under other');

      console.log('Updating cart...');
      const updatedCart = cart.filter((_, index) => !selectedItems[index]);
      updateCart(updatedCart);
      setCart(updatedCart);
      console.log('Cart updated:', updatedCart);

      console.log('Showing success modal...');
      setModalVisible(true);
    } catch (error) {
      console.error('Checkout error:', error);
      Alert.alert('Lỗi', `Không thể lưu đơn hàng: ${error.message}`);
    }
  };

  const handleSavePaymentMethod = () => {
    if (paymentMethod === 'card' && cardNumber && expiryDate && cvv) {
      setSavedCard({ cardNumber, expiryDate, cvv });
      Alert.alert('Thành công', 'Đã lưu phương thức thanh toán!');
    } else {
      Alert.alert('Lỗi', 'Vui lòng nhập đầy đủ thông tin thẻ!');
    }
  };

  const goToHome = () => {
    console.log('Navigating to MenuScreen');
    setModalVisible(false);
    router.replace('/menu');
  };

  const renderItem = ({ item, index }) => (
    <View style={styles.cartItem}>
      <TouchableOpacity onPress={() => toggleItemSelection(index)} style={styles.checkbox}>
        {selectedItems[index] && <Ionicons name="checkmark" size={16} color="#fff" />}
      </TouchableOpacity>
      <View style={styles.itemDetails}>
        <Text style={styles.itemName}>{item.name}</Text>
        <Text style={styles.itemQuantity}>Số lượng: {item.quantity}</Text>
        <Text style={styles.itemPrice}>{(item.price * item.quantity).toLocaleString()} đ</Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Tóm tắt đơn hàng</Text>
      </View>

      <FlatList
        data={cart}
        renderItem={renderItem}
        keyExtractor={(item, index) => index.toString()}
        ListFooterComponent={
          <>
            <View style={styles.summary}>
              <Text style={styles.summaryText}>Tổng cộng</Text>
              <Text style={styles.summaryPrice}>{calculateTotal().toLocaleString()} đ</Text>
            </View>
            <Text style={styles.deliveryTime}>Dự kiến thời gian giao: 15 - 30 phút</Text>

            <View style={styles.paymentMethod}>
              <Text style={styles.paymentMethodText}>Phương thức thanh toán</Text>
              <TouchableOpacity
                style={[
                  styles.paymentOption,
                  paymentMethod === 'cash' && styles.selectedOption,
                ]}
                onPress={() => setPaymentMethod('cash')}
              >
                <Text>Thanh toán khi nhận hàng</Text>
                <Ionicons
                  name={paymentMethod === 'cash' ? 'checkmark-circle' : 'heart-outline'}
                  size={20}
                  color={paymentMethod === 'cash' ? '#FF2E63' : '#999'}
                />
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.paymentOption,
                  paymentMethod === 'card' && styles.selectedOption,
                ]}
                onPress={() => setPaymentMethod('card')}
              >
                <Text>Thẻ Debit</Text>
                <Ionicons
                  name={paymentMethod === 'card' ? 'checkmark-circle' : 'card-outline'}
                  size={20}
                  color={paymentMethod === 'card' ? '#FF2E63' : '#999'}
                />
              </TouchableOpacity>

              {paymentMethod === 'card' && (
                <View style={styles.cardForm}>
                  {savedCard ? (
                    <Text style={styles.savedCardText}>
                      Thẻ đã lưu: **** **** **** {savedCard.cardNumber.slice(-4)}
                    </Text>
                  ) : (
                    <>
                      <TextInput
                        style={styles.input}
                        placeholder="Số thẻ (16 chữ số)"
                        value={cardNumber}
                        onChangeText={setCardNumber}
                        keyboardType="numeric"
                        maxLength={16}
                      />
                      <View style={styles.cardDetails}>
                        <TextInput
                          style={[styles.input, styles.halfInput]}
                          placeholder="MM/YY"
                          value={expiryDate}
                          onChangeText={setExpiryDate}
                          maxLength={5}
                        />
                        <TextInput
                          style={[styles.input, styles.halfInput]}
                          placeholder="CVV"
                          value={cvv}
                          onChangeText={setCvv}
                          keyboardType="numeric"
                          maxLength={3}
                        />
                      </View>
                      <TouchableOpacity
                        style={styles.saveButton}
                        onPress={handleSavePaymentMethod}
                      >
                        <Text style={styles.saveButtonText}>Lưu phương thức thanh toán</Text>
                      </TouchableOpacity>
                    </>
                  )}
                </View>
              )}
            </View>

            <TouchableOpacity style={styles.checkoutButton} onPress={handleCheckout}>
              <Text style={styles.checkoutButtonText}>Thanh toán</Text>
            </TouchableOpacity>
          </>
        }
      />

      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => {
          console.log('Modal close requested');
          setModalVisible(false);
        }}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.checkmarkCircle}>
              <Ionicons name="checkmark" size={40} color="#fff" />
            </View>
            <Text style={styles.modalTitle}>Thành công!</Text>
            <Text style={styles.modalMessage}>
              Chợp Chợp chúc bạn măm măm thật vui, ngon miệng nhé!
            </Text>
            <TouchableOpacity style={styles.modalButton} onPress={goToHome}>
              <Text style={styles.modalButtonText}>Trang chủ</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  backButton: {
    marginRight: 16,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  cartItem: {
    flexDirection: 'row',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    alignItems: 'center',
  },
  checkbox: {
    width: 24,
    height: 24,
    borderWidth: 1,
    borderColor: '#FF2E63',
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
    backgroundColor: '#FF2E63',
  },
  itemDetails: {
    flex: 1,
  },
  itemName: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  itemQuantity: {
    fontSize: 14,
    color: '#666',
    marginVertical: 4,
  },
  itemPrice: {
    fontSize: 16,
    color: '#FF2E63',
  },
  summary: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  summaryText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  summaryPrice: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FF2E63',
  },
  deliveryTime: {
    fontSize: 14,
    color: '#666',
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  paymentMethod: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  paymentMethodText: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  paymentOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderWidth: 1,
    borderColor: '#eee',
    borderRadius: 8,
    marginBottom: 8,
  },
  selectedOption: {
    borderColor: '#FF2E63',
    backgroundColor: '#FFF5F7',
  },
  cardForm: {
    marginTop: 16,
  },
  savedCardText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
  },
  input: {
    borderWidth: 1,
    borderColor: '#eee',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    fontSize: 14,
  },
  cardDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  halfInput: {
    width: '48%',
  },
  saveButton: {
    backgroundColor: '#FF2E63',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  checkoutButton: {
    backgroundColor: '#FF2E63',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    margin: 16,
  },
  checkoutButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    backgroundColor: '#fff',
    padding: 24,
    borderRadius: 12,
    alignItems: 'center',
    width: '80%',
  },
  checkmarkCircle: {
    backgroundColor: '#FF2E63',
    borderRadius: 50,
    width: 60,
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginVertical: 16,
    color: '#FF2E63',
  },
  modalMessage: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
  },
  modalButton: {
    backgroundColor: '#FF2E63',
    padding: 12,
    borderRadius: 8,
    width: '100%',
    alignItems: 'center',
  },
  modalButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});