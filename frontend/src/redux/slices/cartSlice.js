import { createSlice } from "@reduxjs/toolkit";

const getInitialCart = () => {
  try {
    return JSON.parse(localStorage.getItem("skillbridge-cart")) || [];
  } catch {
    return [];
  }
};

const initialState = {
  cartItems: getInitialCart(),
};

const cartSlice = createSlice({
  name: "cart",
  initialState,

  reducers: {
    addToCart: (state, action) => {
      const course = action.payload;

      const alreadyExists = state.cartItems.some(
        (item) => item._id === course._id,
      );

      if (!alreadyExists) {
        state.cartItems.push(course);
        localStorage.setItem(
          "skillbridge-cart",
          JSON.stringify(state.cartItems),
        );
      }
    },

    removeFromCart: (state, action) => {
      state.cartItems = state.cartItems.filter(
        (item) => item._id !== action.payload,
      );

      localStorage.setItem(
        "skillbridge-cart",
        JSON.stringify(state.cartItems),
      );
    },

    clearCart: (state) => {
      state.cartItems = [];

      localStorage.removeItem("skillbridge-cart");
    },
  },
});

export const { addToCart, removeFromCart, clearCart } =
  cartSlice.actions;

export const selectCartItems = (state) => state.cart.cartItems;

export const selectCartCount = (state) =>
  state.cart.cartItems.length;

export const selectCartTotal = (state) =>
  state.cart.cartItems.reduce(
    (total, course) => total + Number(course.price || 0),
    0,
  );

export default cartSlice.reducer;