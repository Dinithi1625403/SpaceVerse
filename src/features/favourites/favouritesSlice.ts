// Manage account favourites with hydration guards and revision-aware save status.
import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { clearAuthenticatedUser, setAuthenticatedUser } from '../auth/authSlice';
import type { SpaceArticle } from '../discovery/types/article';

export interface FavouritesState {
  userId: number | null;
  articles: SpaceArticle[];
  hydration: 'idle' | 'loading' | 'ready' | 'error';
  // Changes on every account transition or hydration retry, including A -> B -> A.
  version: number;
  readError: string | null;
  writeError: string | null;
  revision: number;
  savedRevision: number;
}
const initialState: FavouritesState = {
  userId: null, articles: [], hydration: 'idle', version: 0,
  readError: null, writeError: null, revision: 0, savedRevision: 0,
};

type Session = { userId: number; version: number };
type SaveResult = Session & { revision: number };
function sameSession(state: FavouritesState, session: Session) {
  return state.userId === session.userId && state.version === session.version;
}
function canEdit(state: FavouritesState) {
  return state.userId !== null && state.hydration === 'ready';
}
function changed(state: FavouritesState) {
  state.revision += 1;
  state.writeError = null;
}

const favouritesSlice = createSlice({
  name: 'favourites',
  initialState,
  reducers: {
    addFavourite(state, { payload }: PayloadAction<SpaceArticle>) {
      if (!canEdit(state) || state.articles.some((article) => article.id === payload.id)) return;
      state.articles.push(payload);
      changed(state);
    },
    removeFavourite(state, { payload: id }: PayloadAction<number>) {
      if (!canEdit(state) || !state.articles.some((article) => article.id === id)) return;
      state.articles = state.articles.filter((article) => article.id !== id);
      changed(state);
    },
    toggleFavourite(state, { payload }: PayloadAction<SpaceArticle>) {
      if (!canEdit(state)) return;
      if (state.articles.some((article) => article.id === payload.id)) {
        state.articles = state.articles.filter((article) => article.id !== payload.id);
      } else {
        state.articles.push(payload);
      }
      changed(state);
    },
    requestFavouritesHydration(state) {
      if (state.userId === null || state.hydration === 'ready') return;
      state.version += 1;
      state.hydration = 'loading';
      state.readError = null;
    },
    restoreFavourites(state, { payload }: PayloadAction<Session & { articles: SpaceArticle[] }>) {
      if (!sameSession(state, payload) || state.hydration !== 'loading') return;
      state.articles = payload.articles.filter((article, index, articles) => articles.findIndex((entry) => entry.id === article.id) === index);
      state.hydration = 'ready';
      state.readError = null;
    },
    favouritesHydrationFailed(state, { payload }: PayloadAction<Session & { message: string }>) {
      if (!sameSession(state, payload) || state.hydration !== 'loading') return;
      state.hydration = 'error';
      state.readError = payload.message;
    },
    retryFavouritesSave(state) {
      if (canEdit(state)) state.writeError = null;
    },
    favouritesSaved(state, { payload }: PayloadAction<SaveResult>) {
      if (!sameSession(state, payload)) return;
      state.savedRevision = Math.max(state.savedRevision, payload.revision);
      if (payload.revision === state.revision) state.writeError = null;
    },
    favouritesSaveFailed(state, { payload }: PayloadAction<SaveResult & { message: string }>) {
      if (sameSession(state, payload) && payload.revision === state.revision) state.writeError = payload.message;
    },
    clearActiveFavourites(state) {
      return { ...initialState, version: state.version + 1 };
    },
  },
  extraReducers: (builder) => {
    builder.addCase(setAuthenticatedUser, (state, { payload }) => {
      if (state.userId === payload.id) return;
      return { ...initialState, userId: payload.id, hydration: 'loading', version: state.version + 1 };
    });
    builder.addCase(clearAuthenticatedUser, (state) => ({ ...initialState, version: state.version + 1 }));
  },
});

export const {
  addFavourite, removeFavourite, toggleFavourite, requestFavouritesHydration,
  restoreFavourites, favouritesHydrationFailed, retryFavouritesSave,
  favouritesSaved, favouritesSaveFailed, clearActiveFavourites,
} = favouritesSlice.actions;
export default favouritesSlice.reducer;

type FavouritesRootState = { favourites: FavouritesState };
export const selectAllFavourites = (state: FavouritesRootState) => state.favourites.articles;
export const selectIsFavourite = (state: FavouritesRootState, id: number) => state.favourites.articles.some((article) => article.id === id);
export const selectFavouritesCount = (state: FavouritesRootState) => state.favourites.articles.length;
export const selectFavouritesReady = (state: FavouritesRootState) => state.favourites.hydration === 'ready' && state.favourites.userId !== null;
