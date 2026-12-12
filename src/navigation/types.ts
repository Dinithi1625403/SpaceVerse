import type { NavigatorScreenParams } from '@react-navigation/native';
export type AuthStackParamList = { Login: { registered?: boolean } | undefined; Register: undefined };
export type ArticleDetailsParams = { id: number; section?: 'journal' };
export type HomeStackParamList = { Home: undefined; Details: ArticleDetailsParams };
export type FavouritesStackParamList = { FavouritesList: undefined; Details: ArticleDetailsParams };
export type MainTabParamList = {
  HomeTab: NavigatorScreenParams<HomeStackParamList> | undefined;
  Favourites: NavigatorScreenParams<FavouritesStackParamList> | undefined;
};
