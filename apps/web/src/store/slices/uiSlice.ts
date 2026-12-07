import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface UiState {
  servicesMenuOpen: boolean;
  mobileMenuOpen: boolean;
  commandPaletteOpen: boolean;
}

const initialState: UiState = {
  servicesMenuOpen: false,
  mobileMenuOpen: false,
  commandPaletteOpen: false,
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setServicesMenuOpen(state, action: PayloadAction<boolean>) {
      state.servicesMenuOpen = action.payload;
    },
    setMobileMenuOpen(state, action: PayloadAction<boolean>) {
      state.mobileMenuOpen = action.payload;
    },
    setCommandPaletteOpen(state, action: PayloadAction<boolean>) {
      state.commandPaletteOpen = action.payload;
    },
    closeAllMenus(state) {
      state.servicesMenuOpen = false;
      state.mobileMenuOpen = false;
    },
  },
});

export const {
  setServicesMenuOpen,
  setMobileMenuOpen,
  setCommandPaletteOpen,
  closeAllMenus,
} = uiSlice.actions;
export default uiSlice.reducer;
