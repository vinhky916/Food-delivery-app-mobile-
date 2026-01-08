import AsyncStorage from '@react-native-async-storage/async-storage';

let orders = [];

export const addOrder = async (order) => {
  try {
    const existingOrders = await AsyncStorage.getItem('orders');
    orders = existingOrders ? JSON.parse(existingOrders) : [];
    orders.push(order);
    await AsyncStorage.setItem('orders', JSON.stringify(orders));
    console.log('Order saved to AsyncStorage:', order);
  } catch (error) {
    console.error('Error saving order:', error);
  }
};

export const getOrders = async () => {
  try {
    const orders = await AsyncStorage.getItem('orders');
    return orders ? JSON.parse(orders) : [];
  } catch (error) {
    console.error('Error getting orders:', error);
    return [];
  }
};

export const clearOrders = async () => {
  try {
    await AsyncStorage.removeItem('orders');
    orders = [];
  } catch (error) {
    console.error('Error clearing orders:', error);
  }
};