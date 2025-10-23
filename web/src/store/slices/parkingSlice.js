import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../utils/api';
import { toast } from 'react-toastify';

// Async thunks
export const searchParkingSpots = createAsyncThunk(
  'parking/search',
  async (filters, { rejectWithValue }) => {
    try {
      const response = await api.get('/parking', { params: filters });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message);
    }
  }
);

export const getParkingSpot = createAsyncThunk(
  'parking/getOne',
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.get(`/parking/${id}`);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message);
    }
  }
);

export const createParkingSpot = createAsyncThunk(
  'parking/create',
  async (parkingData, { rejectWithValue }) => {
    try {
      const response = await api.post('/parking', parkingData);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message);
    }
  }
);

export const getMyParkingSpots = createAsyncThunk(
  'parking/getMy',
  async (params, { rejectWithValue }) => {
    try {
      const response = await api.get('/parking/my-spots', { params });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message);
    }
  }
);

export const checkAvailability = createAsyncThunk(
  'parking/checkAvailability',
  async ({ id, start_time, end_time }, { rejectWithValue }) => {
    try {
      const response = await api.get(`/parking/${id}/availability`, {
        params: { start_time, end_time }
      });
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message);
    }
  }
);

const initialState = {
  parkingSpots: [],
  currentParking: null,
  myParkingSpots: [],
  availability: null,
  pagination: {
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0
  },
  loading: false,
  error: null
};

const parkingSlice = createSlice({
  name: 'parking',
  initialState,
  reducers: {
    clearCurrentParking: (state) => {
      state.currentParking = null;
    },
    clearAvailability: (state) => {
      state.availability = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Search
      .addCase(searchParkingSpots.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(searchParkingSpots.fulfilled, (state, action) => {
        state.loading = false;
        state.parkingSpots = action.payload.data;
        state.pagination = action.payload.pagination;
      })
      .addCase(searchParkingSpots.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Get One
      .addCase(getParkingSpot.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getParkingSpot.fulfilled, (state, action) => {
        state.loading = false;
        state.currentParking = action.payload;
      })
      .addCase(getParkingSpot.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Create
      .addCase(createParkingSpot.fulfilled, (state, action) => {
        state.myParkingSpots.unshift(action.payload);
        toast.success('Otopark başarıyla oluşturuldu');
      })
      .addCase(createParkingSpot.rejected, (state, action) => {
        toast.error(action.payload);
      })
      // Get My Spots
      .addCase(getMyParkingSpots.fulfilled, (state, action) => {
        state.myParkingSpots = action.payload.data;
        state.pagination = action.payload.pagination;
      })
      // Check Availability
      .addCase(checkAvailability.fulfilled, (state, action) => {
        state.availability = action.payload;
      });
  }
});

export const { clearCurrentParking, clearAvailability } = parkingSlice.actions;
export default parkingSlice.reducer;

