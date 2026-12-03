// Hook para eliminar un mueble: lo borra en la API (si es de la API)
// y lo deja eliminado de forma permanente en el celular.
import { useMutation } from '@tanstack/react-query';
import { apiClient } from '../services/api';
import { esLocal, useCatalogStore } from '../stores/catalogStore';

export function useDeleteMueble() {
  const eliminarLocal = useCatalogStore((state) => state.eliminar);

  return useMutation<void, Error, string>({
    mutationFn: async (id) => {
      // Los muebles creados por la persona no existen en la API
      if (esLocal(id)) return;
      await apiClient.delete(`/products/${id}`);
    },
    onSuccess: (_datos, id) => eliminarLocal(id),
  });
}
