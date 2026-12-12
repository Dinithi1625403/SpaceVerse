// Connect feature reducers, API caching, and persistence listeners to the shared store.
import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import { spaceApi } from '../features/discovery/services/spaceAPI';
import favouritesReducer from '../features/favourites/favouritesSlice';
import { createFavouritesPersistence } from '../features/favourites/services/favouritesPersistence';

import notesReducer from '../features/notes/notesSlice';
import { createNotesServices } from '../features/notes/services/notesServices';
import { createNotesPersistence } from '../features/notes/services/notesPersistence';

import themeReducer from '../theme/themeSlice';
import { createThemePersistence } from '../theme/themePersistence';

const themePersistence = createThemePersistence();
const notes = createNotesServices();
const notesPersistence = createNotesPersistence(notes);
const favouritesPersistence = createFavouritesPersistence();
export const store = configureStore({
  reducer: {
    auth: authReducer,
    theme: themeReducer,
    favourites: favouritesReducer,
    notes: notesReducer,
    [spaceApi.reducerPath]: spaceApi.reducer,
  },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware({ thunk: { extraArgument: { notes } } })
    .prepend(favouritesPersistence.middleware, notesPersistence.middleware, themePersistence.middleware)
    .concat(spaceApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
