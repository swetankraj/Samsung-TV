// Redux Store Configuration

import { configureStore } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';
import { contentApi } from './api/contentApi';
import navigationReducer from './slices/navigationSlice';

export const store = configureStore({
  reducer: {
    // RTK Query API
    [contentApi.reducerPath]: contentApi.reducer,
    
    // State slices
    navigation: navigationReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      // Optimize for TV performance
      serializableCheck: {
        // Ignore these action types for performance
        ignoredActions: ['contentApi/executeQuery/fulfilled'],
      },
    }).concat(contentApi.middleware),
  devTools: import.meta.env.MODE !== 'production', // Enable Redux DevTools in dev
});

// Setup listeners for refetchOnFocus/refetchOnReconnect
setupListeners(store.dispatch);

// Infer types from store
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

