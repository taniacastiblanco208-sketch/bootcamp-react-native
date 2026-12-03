// Store de Zustand con persistencia: guarda en el celular los cambios que la
// persona hace al catálogo, porque la API de práctica (DummyJSON) no guarda nada.
//   creados:    muebles nuevos (ids que empiezan por "local-")
//   editados:   cambios hechos a muebles de la API, por id
//   eliminados: ids de la API que la persona eliminó
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { Mueble } from '../types';

export const PREFIJO_LOCAL = 'local-';

// ¿Este mueble lo creó la persona (no existe en la API)?
export const esLocal = (id: string): boolean => id.startsWith(PREFIJO_LOCAL);

interface CatalogStore {
  creados: Mueble[];
  editados: Record<string, Mueble>;
  eliminados: string[];
  agregarCreado: (mueble: Mueble) => void;
  actualizar: (mueble: Mueble) => void;
  eliminar: (id: string) => void;
}

export const useCatalogStore = create<CatalogStore>()(
  persist(
    (set) => ({
      creados: [],
      editados: {},
      eliminados: [],

      agregarCreado: (mueble) =>
        set((state) => ({ creados: [mueble, ...state.creados] })),

      actualizar: (mueble) =>
        set((state) =>
          esLocal(mueble.id)
            ? { creados: state.creados.map((m) => (m.id === mueble.id ? mueble : m)) }
            : { editados: { ...state.editados, [mueble.id]: mueble } }
        ),

      eliminar: (id) =>
        set((state) => {
          if (esLocal(id)) {
            return { creados: state.creados.filter((m) => m.id !== id) };
          }
          const { [id]: _quitado, ...resto } = state.editados;
          return {
            editados: resto,
            eliminados: state.eliminados.includes(id)
              ? state.eliminados
              : [...state.eliminados, id],
          };
        }),
    }),
    {
      name: 'catalogo-muebles',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
