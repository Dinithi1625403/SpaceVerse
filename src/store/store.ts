import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import { spaceApi } from '../features/discovery/services/spaceAPI';
import favouritesReducer from '../features/favourites/favouritesSlice';
import { createFavouritesPersistence } from '../features/favourites/services/favouritesPersistence';

import journalReducer from '../features/journal/journalSlice';
import { createJournalServices } from '../features/journal/services/journalServices';
import { createJournalPersistence } from '../features/journal/services/journalPersistence';

import themeReducer from '../theme/themeSlice';
import { createThemePersistence } from '../theme/themePersistence';

const themePersistence = createThemePersistence();
const journal = createJournalServices();
const journalPersistence = createJournalPersistence(journal);
const favouritesPersistence = createFavouritesPersistence();
export const store = configureStore({
  reducer: {
    auth: authReducer,
    theme: themeReducer,
    favourites: favouritesReducer,
    journal: journalReducer,
    [spaceApi.reducerPath]: spaceApi.reducer,
  },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware({ thunk: { extraArgument: { journal } } })
    .prepend(favouritesPersistence.middleware, journalPersistence.middleware, themePersistence.middleware)
    .concat(spaceApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
