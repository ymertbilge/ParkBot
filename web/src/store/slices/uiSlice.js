import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  sidebarOpen: true,
  mobileMenuOpen: false,
  searchFilters: {
    latitude: null,
    longitude: null,
    radius: 5,
    city: '',
    min_price: '',
    max_price: '',
    is_covered: false,
    has_security: false,
    has_ev_charging: false,
    has_handicap_access: false,
    has_cctv: false
  },
  mapCenter: {
    lat: 41.0082,
    lng: 28.9784
  },
  mapZoom: 12
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    toggleSidebar: (state) => {
      state.sidebarOpen = !state.sidebarOpen;
    },
    toggleMobileMenu: (state) => {
      state.mobileMenuOpen = !state.mobileMenuOpen;
    },
    setSearchFilters: (state, action) => {
      state.searchFilters = { ...state.searchFilters, ...action.payload };
    },
    clearSearchFilters: (state) => {
      state.searchFilters = initialState.searchFilters;
    },
    setMapCenter: (state, action) => {
      state.mapCenter = action.payload;
    },
    setMapZoom: (state, action) => {
      state.mapZoom = action.payload;
    }
  }
});

export const {
  toggleSidebar,
  toggleMobileMenu,
  setSearchFilters,
  clearSearchFilters,
  setMapCenter,
  setMapZoom
} = uiSlice.actions;

export default uiSlice.reducer;

