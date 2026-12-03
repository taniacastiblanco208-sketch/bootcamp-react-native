// Hook para editar un mueble: guarda los cambios en el celular
// (y en "Guardados", si el mueble estaba ahí).
import { useMutation } from '@tanstack/react-query';
import { MuebleFormData } from '../schemas/muebleSchema';
import { deFormulario } from '../services/mappers';
import { useCatalogStore } from '../stores/catalogStore';
import { useSavedStore } from '../stores/savedStore';
import { Mueble } from '../types';

interface EditarArgs {
  base: Mueble; // el mueble tal como estaba
  datos: MuebleFormData; // lo que salió del formulario
}

export function useUpdateMueble() {
  const actualizar = useCatalogStore((state) => state.actualizar);
  const actualizarGuardado = useSavedStore((state) => state.updateItem);

  return useMutation<Mueble, Error, EditarArgs>({
    mutationFn: async ({ base, datos }) => deFormulario(datos, base.id, base),
    onSuccess: (mueble) => {
      actualizar(mueble);
      actualizarGuardado(mueble);
    },
  });
}
