import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import { spaceApi } from '../features/discovery/services/spaceAPI';
import favouritesReducer from '../features/favourites/favouritesSlice';
import { createFavouritesPersistence } from '../features/favourites/services/favouritesPersistence';

const favouritesPersistence = createFavouritesPersistence();
export const store = configureStore({
  reducer: {
    auth: authReducer,
    favourites: favouritesReducer,
    [spaceApi.reducerPath]: spaceApi.reducer,
  },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware()
    .prepend(favouritesPersistence.middleware)
    .concat(spaceApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
