import { createSlice } from "@reduxjs/toolkit";

const getInitialWishlist = () => {
  try {
    return JSON.parse(localStorage.getItem("skillbridge-wishlist")) || [];
  } catch {
    return [];
  }
};

const initialState = {
  wishlistItems: getInitialWishlist(),
};

const wishlistSlice = createSlice({
  name: "wishlist",
  initialState,

  reducers: {
    addToWishlist: (state, action) => {
      const course = action.payload;

      const alreadyExists = state.wishlistItems.some(
        (item) => item._id === course._id
      );

      if (!alreadyExists) {
        state.wishlistItems.push(course);

        localStorage.setItem(
          "skillbridge-wishlist",
          JSON.stringify(state.wishlistItems)
        );
      }
    },

    removeFromWishlist: (state, action) => {
      state.wishlistItems = state.wishlistItems.filter(
        (item) => item._id !== action.payload
      );

      localStorage.setItem(
        "skillbridge-wishlist",
        JSON.stringify(state.wishlistItems)
      );
    },

    clearWishlist: (state) => {
      state.wishlistItems = [];

      localStorage.removeItem("skillbridge-wishlist");
    },
  },
});

export const {
  addToWishlist,
  removeFromWishlist,
  clearWishlist,
} = wishlistSlice.actions;

export const selectWishlistItems = (state) =>
  state.wishlist.wishlistItems;

export const selectWishlistCount = (state) =>
  state.wishlist.wishlistItems.length;

export const selectIsWishlisted = (state, courseId) =>
  state.wishlist.wishlistItems.some(
    (item) => item._id === courseId
  );

export default wishlistSlice.reducer;