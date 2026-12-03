// Navegación principal: pestañas abajo (Catálogo y Favoritos)
// y, dentro de Catálogo, un stack para ir de la lista al detalle.
import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { CreateScreen } from '../screens/CreateScreen';
import { DetailScreen } from '../screens/DetailScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { QuoteScreen } from '../screens/QuoteScreen';
import { SavedScreen } from '../screens/SavedScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { useSavedStore } from '../stores/savedStore';
import { COLORS, TYPOGRAPHY } from '../theme';
import { HomeStackParamList, RootTabParamList } from './types';

const Tab = createBottomTabNavigator<RootTabParamList>();
const Stack = createNativeStackNavigator<HomeStackParamList>();

// Ícono de cada pestaña
const ICONOS: Record<keyof RootTabParamList, keyof typeof Ionicons.glyphMap> = {
  Home: 'home-outline',
  Saved: 'bookmark-outline',
  Settings: 'settings-outline',
};

// Stack de la pestaña Catálogo: lista -> detalle
function HomeStack(): React.JSX.Element {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: COLORS.header },
        headerTintColor: COLORS.textLight, // color de la flecha y el título
      }}
    >
      {/* La lista trae su propio encabezado con buscador, así que ocultamos el del stack */}
      <Stack.Screen
        name="HomeList"
        component={HomeScreen}
        options={{ headerShown: false }}
      />
      {/* El título del detalle es el nombre del mueble que llegó por params */}
      <Stack.Screen
        name="HomeDetail"
        component={DetailScreen}
        options={({ route }) => ({ title: route.params.name })}
      />
      {/* Formulario para crear o editar un mueble */}
      <Stack.Screen
        name="HomeCreate"
        component={CreateScreen}
        options={({ route }) => ({
          title: route.params?.id ? 'Editar mueble' : 'Nuevo mueble',
        })}
      />
      {/* Formulario para solicitar una cotización */}
      <Stack.Screen
        name="HomeQuote"
        component={QuoteScreen}
        options={{ title: 'Solicitar cotización' }}
      />
    </Stack.Navigator>
  );
}

export function RootNavigator(): React.JSX.Element {
  // Cantidad de guardados: el selector hace que el badge se actualice en tiempo real
  const cantidadGuardados = useSavedStore((state) => state.items.length);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ color, size }) => (
          <Ionicons name={ICONOS[route.name]} size={size} color={color} />
        ),
        tabBarActiveTintColor: COLORS.accent,
        tabBarInactiveTintColor: COLORS.textSecondary,
        tabBarLabelStyle: { fontWeight: TYPOGRAPHY.weight.semibold },
        headerStyle: { backgroundColor: COLORS.header },
        headerTintColor: COLORS.textLight,
      })}
    >
      {/* El stack ya muestra su propio encabezado, por eso se oculta el de la pestaña */}
      <Tab.Screen
        name="Home"
        component={HomeStack}
        options={{ title: 'Catálogo', headerShown: false }}
      />
      {/* El badge muestra cuántos muebles hay guardados (y se oculta si es 0) */}
      <Tab.Screen
        name="Saved"
        component={SavedScreen}
        options={{
          title: 'Guardados',
          tabBarBadge: cantidadGuardados > 0 ? cantidadGuardados : undefined,
        }}
      />
      {/* Preferencias (MMKV) y código de acceso (SecureStore) */}
      <Tab.Screen name="Settings" component={SettingsScreen} options={{ title: 'Ajustes' }} />
    </Tab.Navigator>
  );
}
