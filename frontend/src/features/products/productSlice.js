
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import {
  getProducts,
  getProductById
} from "../../services/productService";

// Fetch products from our Express backend
export const fetchProducts = createAsyncThunk(
  "products/fetchProducts",

  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await getProducts(params);

      return response;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
        error.message ||
        "Failed to fetch products"
      );
    }
  }
);

// Fetch a single product
export const fetchProductById = createAsyncThunk(
  "products/fetchProductById",

  async (id, { rejectWithValue }) => {
    try {
      const response = await getProductById(id);

      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
        error.message ||
        "Failed to fetch product"
      );
    }
  }
);

const initialState = {
  items: [],
  selectedProduct: null,

  pagination: {
    currentPage: 1,
    limit: 10,
    totalProducts: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: false
  },

  status: "idle",
  detailsStatus: "idle",
  error: null
};

const productSlice = createSlice({
  name: "products",

  initialState,

  reducers: {
    clearProductError(state) {
      state.error = null;
    },

    clearSelectedProduct(state) {
      state.selectedProduct = null;
      state.detailsStatus = "idle";
    }
  },

  extraReducers: (builder) => {
    builder

      // FETCH ALL PRODUCTS
      .addCase(fetchProducts.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })

      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload.data;
        state.pagination = action.payload.pagination;
      })

      .addCase(fetchProducts.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })

      // FETCH PRODUCT DETAILS
      .addCase(fetchProductById.pending, (state) => {
        state.detailsStatus = "loading";
        state.selectedProduct = null;
      })

      .addCase(fetchProductById.fulfilled, (state, action) => {
        state.detailsStatus = "succeeded";
        state.selectedProduct = action.payload;
      })

      .addCase(fetchProductById.rejected, (state, action) => {
        state.detailsStatus = "failed";
        state.error = action.payload;
      });
  }
});

export const {
  clearProductError,
  clearSelectedProduct
} = productSlice.actions;

export default productSlice.reducer;

