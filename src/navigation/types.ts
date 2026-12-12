import type { NavigatorScreenParams } from '@react-navigation/native';
export type AuthStackParamList = { Login: { registered?: boolean } | undefined; Register: undefined };
export type HomeStackParamList = { Home: undefined; Details: { id: number } };
export type FavouritesStackParamList = { FavouritesList: undefined; Details: { id: number } };
export type MainTabParamList = {
  HomeTab: NavigatorScreenParams<HomeStackParamList> | undefined;
  Favourites: NavigatorScreenParams<FavouritesStackParamList> | undefined;
};
