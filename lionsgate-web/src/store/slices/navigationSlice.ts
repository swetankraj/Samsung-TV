// Navigation & Focus State Slice

import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export type FocusArea = 'sidebar' | 'hero' | 'hero-buttons' | 'rails' | 'detail-buttons' | 'detail-morelike';

interface NavigationState {
  focusArea: FocusArea;
  sidebarIndex: number;
  heroIndex: number;
  heroButtonIndex: number;
  railIndex: number;
  cardIndex: number;
  previousFocusArea: FocusArea;
}

const initialState: NavigationState = {
  focusArea: 'hero',
  sidebarIndex: 0,
  heroIndex: 0,
  heroButtonIndex: 0,
  railIndex: 0,
  cardIndex: 0,
  previousFocusArea: 'hero-buttons',
};

const navigationSlice = createSlice({
  name: 'navigation',
  initialState,
  reducers: {
    setFocusArea: (state, action: PayloadAction<FocusArea>) => {
      state.previousFocusArea = state.focusArea;
      state.focusArea = action.payload;
    },
    setSidebarIndex: (state, action: PayloadAction<number>) => {
      state.sidebarIndex = action.payload;
    },
    setHeroIndex: (state, action: PayloadAction<number>) => {
      state.heroIndex = action.payload;
    },
    setHeroButtonIndex: (state, action: PayloadAction<number>) => {
      state.heroButtonIndex = action.payload;
    },
    setRailIndex: (state, action: PayloadAction<number>) => {
      state.railIndex = action.payload;
    },
    setCardIndex: (state, action: PayloadAction<number>) => {
      state.cardIndex = action.payload;
    },
    setPreviousFocusArea: (state, action: PayloadAction<FocusArea>) => {
      state.previousFocusArea = action.payload;
    },
    resetNavigation: () => initialState,
  },
});

export const {
  setFocusArea,
  setSidebarIndex,
  setHeroIndex,
  setHeroButtonIndex,
  setRailIndex,
  setCardIndex,
  setPreviousFocusArea,
  resetNavigation,
} = navigationSlice.actions;

export default navigationSlice.reducer;

