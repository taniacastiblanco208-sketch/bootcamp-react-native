// Hooks que piden los muebles a la API con TanStack Query y les aplican
// los cambios guardados en el celular (creados, editados y eliminados).
import { useMemo } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../services/api';
import { aMueble } from '../services/mappers';
import { esLocal, useCatalogStore } from '../stores/catalogStore';
import { Mueble, ProductoApi } from '../types';

export const MUEBLES_QUERY_KEY = ['muebles'] as const;

interface RespuestaLista {
  products: ProductoApi[];
}

// Clave de AsyncStorage donde se guarda la última lista traída de la API
const CACHE_KEY = '@muebles_cache';

// La lista y de dónde salió: de la red o de la copia guardada en el celular
interface ListaApi {
  items: Mueble[];
  origen: 'red' | 'cache';
}

// Lee la copia guardada (null si no hay o está dañada)
async function leerCache(): Promise<Mueble[] | null> {
  try {
    const crudo = await AsyncStorage.getItem(CACHE_KEY);
    return crudo ? (JSON.parse(crudo) as Mueble[]) : null;
  } catch {
    return null;
  }
}

// Lista de muebles: los de la API (sin eliminados y con ediciones) + los creados
export function useMuebles() {
  const creados = useCatalogStore((state) => state.creados);
  const editados = useCatalogStore((state) => state.editados);
  const eliminados = useCatalogStore((state) => state.eliminados);

  const consulta = useQuery<ListaApi>({
    queryKey: MUEBLES_QUERY_KEY,
    queryFn: async (): Promise<ListaApi> => {
      try {
        const { data } = await apiClient.get<RespuestaLista>(
          '/products/category/furniture'
        );
        const items = data.products.map(aMueble);
        // Con red: guardamos una copia para cuando no haya conexión
        await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(items)).catch(() => undefined);
        return { items, origen: 'red' };
      } catch (error) {
        // Sin red: usamos la copia guardada; si tampoco hay copia, es un error
        const copia = await leerCache();
        if (copia) return { items: copia, origen: 'cache' };
        throw error;
      }
    },
  });

  const data = useMemo<Mueble[] | undefined>(() => {
    if (!consulta.data) return undefined;
    const deLaApi = consulta.data.items
      .filter((m) => !eliminados.includes(m.id))
      .map((m) => editados[m.id] ?? m);
    return [...creados, ...deLaApi];
  }, [consulta.data, creados, editados, eliminados]);

  // desdeCache: true cuando la lista salió de la copia guardada (sin red)
  return { ...consulta, data, desdeCache: consulta.data?.origen === 'cache' };
}

// Un solo mueble por id. Los creados por la persona viven en el celular;
// los de la API se piden al servidor y se les aplica la edición guardada.
export function useMueble(id: string) {
  const local = useCatalogStore((state) => state.creados.find((m) => m.id === id));
  const editado = useCatalogStore((state) => state.editados[id]);

  const consulta = useQuery<Mueble>({
    queryKey: [...MUEBLES_QUERY_KEY, id],
    queryFn: async () => {
      const { data } = await apiClient.get<ProductoApi>(`/products/${id}`);
      return aMueble(data);
    },
    enabled: id !== '' && !esLocal(id), // los locales no existen en la API
  });

  const data: Mueble | undefined = local ?? editado ?? consulta.data;

  return {
    data,
    isLoading: data === undefined && consulta.isLoading,
    isError: data === undefined && consulta.isError,
    error: consulta.error,
    refetch: consulta.refetch,
  };
}
