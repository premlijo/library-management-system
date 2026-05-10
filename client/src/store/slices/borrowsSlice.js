import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

// Create axios instance
const api = axios.create({
  baseURL: process.env.NODE_ENV === 'production' 
    ? '/api' 
    : 'http://localhost:5001/api',
  headers: {
    'Content-Type': 'application/json',
  },
});


// Async thunks
export const fetchMyBorrows = createAsyncThunk(
  'borrows/fetchMyBorrows',
  async (params, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('token');
      if (token) {
        api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      }
      const queryString = new URLSearchParams(params).toString();
      const response = await api.get(`/borrow/my-borrows?${queryString}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch borrows');
    }
  }
);

export const returnBook = createAsyncThunk(
  'borrows/returnBook',
  async (borrowId, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('token');
      if (token) {
        api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      }
      const response = await api.post(`/borrow/return/${borrowId}`);
      return { borrowId, data: response.data };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to return book');
    }
  }
);

export const extendDueDate = createAsyncThunk(
  'borrows/extendDueDate',
  async ({ borrowId, extendDays = 7 }, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('token');
      if (token) {
        api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      }
      const response = await api.put(`/borrow/extend/${borrowId}`, { extendDays });
      return { borrowId, data: response.data };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to extend due date');
    }
  }
);

export const fetchCurrentBorrows = createAsyncThunk(
  'borrows/fetchCurrentBorrows',
  async (_, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('token');
      if (token) {
        api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      }
      const response = await api.get('/borrow/current');
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch current borrows');
    }
  }
);

// Initial state
const initialState = {
  myBorrows: [],
  currentBorrows: [],
  loading: false,
  error: null,
  pagination: {
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  },
  filters: {
    status: '',
  },
};

// Borrows slice
const borrowsSlice = createSlice({
  name: 'borrows',
  initialState,
  reducers: {
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch my borrows
      .addCase(fetchMyBorrows.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMyBorrows.fulfilled, (state, action) => {
        state.loading = false;
        state.myBorrows = action.payload.borrowRecords;
        state.pagination = action.payload.pagination;
        state.error = null;
      })
      .addCase(fetchMyBorrows.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch current borrows
      .addCase(fetchCurrentBorrows.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCurrentBorrows.fulfilled, (state, action) => {
        state.loading = false;
        state.currentBorrows = action.payload.currentBorrows;
        state.error = null;
      })
      .addCase(fetchCurrentBorrows.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Return book
      .addCase(returnBook.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(returnBook.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
        // Update the returned book in myBorrows
        const borrowIndex = state.myBorrows.findIndex(borrow => borrow.id === action.payload.borrowId);
        if (borrowIndex !== -1) {
          state.myBorrows[borrowIndex].status = 'RETURNED';
          state.myBorrows[borrowIndex].returnedAt = new Date().toISOString();
        }
      })
      .addCase(returnBook.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Extend due date
      .addCase(extendDueDate.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(extendDueDate.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
        // Update the extended borrow in myBorrows
        const borrowIndex = state.myBorrows.findIndex(borrow => borrow.id === action.payload.borrowId);
        if (borrowIndex !== -1) {
          const currentDueDate = new Date(state.myBorrows[borrowIndex].dueDate);
          currentDueDate.setDate(currentDueDate.getDate() + 7);
          state.myBorrows[borrowIndex].dueDate = currentDueDate.toISOString();
        }
      })
      .addCase(extendDueDate.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { setFilters, clearError } = borrowsSlice.actions;
export default borrowsSlice.reducer;
