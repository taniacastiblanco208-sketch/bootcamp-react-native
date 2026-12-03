// Preferencias del usuario guardadas con MMKV.
// Los hooks useMMKV* funcionan como useState, pero respaldados por disco:
// el valor cambia en pantalla al instante, se guarda sin "await" y
// sobrevive aunque se cierre la app.
import { useMMKVBoolean, useMMKVNumber, useMMKVString } from 'react-native-mmkv';
import { storage } from '../storage/mmkv';

// Claves de cada preferencia (constantes para evitar errores de escritura)
const PREF_KEYS = {
  SORT_BY: 'pref_sortBy',
  SORT_ORDER: 'pref_sortOrder',
  COMPACT_MODE: 'pref_compactMode',
  ITEMS_PER_PAGE: 'pref_itemsPerPage',
} as const;

export type SortBy = 'nombre' | 'precio';
export type SortOrder = 'asc' | 'desc';

// Opciones permitidas de "muebles por página"
export const OPCIONES_POR_PAGINA = [5, 10, 20] as const;

export function usePreferences() {
  const [sortBy, setSortBy] = useMMKVString(PREF_KEYS.SORT_BY, storage);
  const [sortOrder, setSortOrder] = useMMKVString(PREF_KEYS.SORT_ORDER, storage);
  const [compactMode, setCompactMode] = useMMKVBoolean(PREF_KEYS.COMPACT_MODE, storage);
  const [itemsPerPage, setItemsPerPage] = useMMKVNumber(PREF_KEYS.ITEMS_PER_PAGE, storage);

  return {
    // Valores con respaldo, por si todavía no se ha guardado nada
    sortBy: (sortBy === 'precio' ? 'precio' : 'nombre') as SortBy,
    setSortBy: (valor: SortBy): void => setSortBy(valor),

    sortOrder: (sortOrder === 'desc' ? 'desc' : 'asc') as SortOrder,
    setSortOrder: (valor: SortOrder): void => setSortOrder(valor),

    compactMode: compactMode ?? false,
    setCompactMode: (valor: boolean): void => setCompactMode(valor),

    itemsPerPage: itemsPerPage ?? 10,
    setItemsPerPage: (valor: number): void => setItemsPerPage(valor),
  };
}
