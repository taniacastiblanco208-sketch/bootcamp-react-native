// Hook para crear un mueble nuevo: envía el POST a la API (práctica)
// y guarda el mueble en el celular para que aparezca en el catálogo.
import { useMutation } from '@tanstack/react-query';
import { MuebleFormData } from '../schemas/muebleSchema';
import { apiClient } from '../services/api';
import { COP_POR_USD, deFormulario } from '../services/mappers';
import { PREFIJO_LOCAL, useCatalogStore } from '../stores/catalogStore';
import { Mueble } from '../types';

export function useCreateMueble() {
  const agregarCreado = useCatalogStore((state) => state.agregarCreado);

  return useMutation<Mueble, Error, MuebleFormData>({
    mutationFn: async (datos) => {
      await apiClient.post('/products/add', {
        title: datos.nombre,
        description: datos.descripcion,
        price: datos.precio / COP_POR_USD, // la API trabaja en dólares
        category: 'furniture',
      });
      // La API siempre responde el mismo id, así que creamos uno propio
      return deFormulario(datos, `${PREFIJO_LOCAL}${Date.now()}`);
    },
    onSuccess: (mueble) => agregarCreado(mueble),
  });
}
