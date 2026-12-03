// Tipos de la navegación: dicen qué pantallas existen y qué datos recibe cada una.
import type { NavigatorScreenParams } from '@react-navigation/native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { CategoriaMueble } from '../types';

// Pantallas del stack que vive dentro de la pestaña "Home"
export type HomeStackParamList = {
  HomeList: undefined; // la lista no recibe datos
  HomeDetail: {
    // datos que se envían al detalle
    id: string;
    name: string;
    categoria: CategoriaMueble;
    precio: number;
  };
  HomeCreate: { id?: string } | undefined; // formulario: sin id crea, con id edita
  HomeQuote: { id: string; name: string; precio: number }; // solicitar cotización
};

// Pestañas de abajo
export type RootTabParamList = {
  Home: NavigatorScreenParams<HomeStackParamList>; // dentro va el stack
  Saved: undefined; // muebles guardados (viene del store)
  Settings: undefined; // preferencias (MMKV) y código de acceso (SecureStore)
};

// Tipos listos para usar en cada pantalla (props de navigation y route)
export type HomeListProps = NativeStackScreenProps<HomeStackParamList, 'HomeList'>;
export type HomeCreateProps = NativeStackScreenProps<HomeStackParamList, 'HomeCreate'>;
export type HomeQuoteProps = NativeStackScreenProps<HomeStackParamList, 'HomeQuote'>;
export type HomeDetailProps = NativeStackScreenProps<HomeStackParamList, 'HomeDetail'>;
export type SavedProps = BottomTabScreenProps<RootTabParamList, 'Saved'>;
export type SettingsProps = BottomTabScreenProps<RootTabParamList, 'Settings'>;
