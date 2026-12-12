import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import { spaceApi } from '../features/discovery/services/spaceAPI';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    [spaceApi.reducerPath]: spaceApi.reducer,
  },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(spaceApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
