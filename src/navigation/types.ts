// Describe route parameters and nested destinations for typed navigation.
import type { NavigatorScreenParams } from '@react-navigation/native';
export type AuthStackParamList = { Login: { registered?: boolean } | undefined; Register: undefined };
export type ArticleDetailsParams = { id: number; section?: 'notes' };
export type HomeStackParamList = { Home: undefined; Details: ArticleDetailsParams };
export type FavouritesStackParamList = { FavouritesList: undefined; Details: ArticleDetailsParams };
export type NotesStackParamList = { NotesList: undefined; AddNote: undefined; NoteEditor: { id: number }; Details: ArticleDetailsParams };
export type MainTabParamList = {
  HomeTab: NavigatorScreenParams<HomeStackParamList> | undefined;
  FavouritesTab: NavigatorScreenParams<FavouritesStackParamList> | undefined;
  NotesTab: NavigatorScreenParams<NotesStackParamList> | undefined;
  ProfileTab: undefined;
};
