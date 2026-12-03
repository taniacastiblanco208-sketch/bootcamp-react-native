// Store de Zustand: guarda los muebles que la persona marca como "Guardados".
// Un store es un lugar central donde vive el estado, y cualquier pantalla
// puede leerlo o cambiarlo sin pasar props de una a otra.
// Semana 07: con persist, la lista queda guardada en MMKV y sobrevive al
// cerrar la app.
import { create } from 'zustand';
import { createJSONStorage, persist, StateStorage } from 'zustand/middleware';
import { storage } from '../storage/mmkv';
import { Mueble } from '../types';

// Qué datos y qué acciones tiene el store
interface SavedStore {
  items: Mueble[]; // muebles guardados
  addItem: (mueble: Mueble) => void; // guarda un mueble (sin repetirlo)
  removeItem: (id: string) => void; // quita un mueble por su id
  updateItem: (mueble: Mueble) => void; // actualiza un mueble guardado (si existe)
  clearAll: () => void; // quita todos
  isItemSaved: (id: string) => boolean; // ¿este mueble ya está guardado?
}

// Adaptador: convierte MMKV a la interfaz que Zustand espera para persistir
const mmkvStorage: StateStorage = {
  getItem: (clave) => storage.getString(clave) ?? null,
  setItem: (clave, valor) => storage.set(clave, valor),
  removeItem: (clave) => {
    storage.remove(clave);
  },
};

// useSavedStore es el "hook" que usan las pantallas para leer el store
export const useSavedStore = create<SavedStore>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (mueble) => {
        // Si ya está guardado, no hacemos nada (evita duplicados)
        if (get().items.some((m) => m.id === mueble.id)) return;
        set((state) => ({ items: [...state.items, mueble] }));
      },

      removeItem: (id) => {
        // Nos quedamos con todos los muebles menos el que tiene ese id
        set((state) => ({ items: state.items.filter((m) => m.id !== id) }));
      },

      updateItem: (mueble) => {
        set((state) => ({
          items: state.items.map((m) => (m.id === mueble.id ? mueble : m)),
        }));
      },

      clearAll: () => {
        set({ items: [] });
      },

      isItemSaved: (id) => get().items.some((m) => m.id === id),
    }),
    {
      name: 'guardados', // clave en MMKV
      storage: createJSONStorage(() => mmkvStorage),
      partialize: (state) => ({ items: state.items }), // solo se guardan los datos
    }
  )
);
