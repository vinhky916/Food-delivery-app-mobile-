let cartItems = []; // Khai báo biến cartItems

export const addToCart = (item) => {
  const existingItemIndex = cartItems.findIndex((cartItem) => cartItem.name === item.name);

  if (existingItemIndex !== -1) {
    // Nếu món ăn đã tồn tại, không thay đổi số lượng, chỉ cập nhật spiceLevel nếu cần
    cartItems[existingItemIndex] = {
      ...cartItems[existingItemIndex],
      spiceLevel: item.spiceLevel,
    };
  } else {
    // Nếu món ăn chưa tồn tại, thêm mới với số lượng và các thuộc tính khác
    cartItems = [...cartItems, { ...item }];
  }
};

export const removeFromCart = (index) => {
  cartItems = cartItems.filter((_, i) => i !== index); // Xóa món tại index
};

export const getCartItems = () => {
  return [...cartItems]; // Trả về bản sao để tránh thay đổi trực tiếp từ bên ngoài
};

export const clearCart = () => {
  cartItems = [];
};

export const updateCart = (newCart) => {
  cartItems = [...newCart]; // Cập nhật toàn bộ giỏ hàng
};