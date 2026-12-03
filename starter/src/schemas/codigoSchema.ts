// Esquema Zod del código de acceso de administrador.
import { z } from 'zod';

export const codigoSchema = z.object({
  codigo: z.string().trim().regex(/^\d{4,8}$/, 'Debe tener de 4 a 8 dígitos'),
});

export type CodigoFormData = z.output<typeof codigoSchema>;
