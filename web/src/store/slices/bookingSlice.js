import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../utils/api';
import { toast } from 'react-toastify';

// Async thunks
export const createBooking = createAsyncThunk(
  'booking/create',
  async (bookingData, { rejectWithValue }) => {
    try {
      const response = await api.post('/bookings', bookingData);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message);
    }
  }
);

export const getMyBookings = createAsyncThunk(
  'booking/getMy',
  async (params, { rejectWithValue }) => {
    try {
      const response = await api.get('/bookings/my-bookings', { params });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message);
    }
  }
);

export const getBooking = createAsyncThunk(
  'booking/getOne',
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.get(`/bookings/${id}`);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message);
    }
  }
);

export const cancelBooking = createAsyncThunk(
  'booking/cancel',
  async ({ id, cancellation_reason }, { rejectWithValue }) => {
    try {
      const response = await api.post(`/bookings/${id}/cancel`, { cancellation_reason });
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message);
    }
  }
);

const initialState = {
  bookings: [],
  currentBooking: null,
  pagination: {
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0
  },
  loading: false,
  error: null
};

const bookingSlice = createSlice({
  name: 'booking',
  initialState,
  reducers: {
    clearCurrentBooking: (state) => {
      state.currentBooking = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Create
      .addCase(createBooking.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createBooking.fulfilled, (state, action) => {
        state.loading = false;
        state.currentBooking = action.payload;
        toast.success('Rezervasyon oluşturuldu');
      })
      .addCase(createBooking.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        toast.error(action.payload);
      })
      // Get My Bookings
      .addCase(getMyBookings.pending, (state) => {
        state.loading = true;
      })
      .addCase(getMyBookings.fulfilled, (state, action) => {
        state.loading = false;
        state.bookings = action.payload.data;
        state.pagination = action.payload.pagination;
      })
      .addCase(getMyBookings.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Get One
      .addCase(getBooking.fulfilled, (state, action) => {
        state.currentBooking = action.payload;
      })
      // Cancel
      .addCase(cancelBooking.fulfilled, (state, action) => {
        state.currentBooking = action.payload;
        const index = state.bookings.findIndex(b => b.id === action.payload.id);
        if (index !== -1) {
          state.bookings[index] = action.payload;
        }
        toast.success('Rezervasyon iptal edildi');
      })
      .addCase(cancelBooking.rejected, (state, action) => {
        toast.error(action.payload);
      });
  }
});

export const { clearCurrentBooking } = bookingSlice.actions;
export default bookingSlice.reducer;

