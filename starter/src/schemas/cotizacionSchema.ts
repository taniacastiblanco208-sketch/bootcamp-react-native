// Esquema Zod del formulario "Solicitar cotización".
import { z } from 'zod';

export const cotizacionSchema = z.object({
  nombre: z
    .string()
    .trim()
    .min(1, 'El nombre es requerido')
    .min(3, 'Mínimo 3 caracteres')
    .max(60, 'Máximo 60 caracteres'),

  email: z.string().trim().min(1, 'El correo es requerido').email('Correo inválido'),

  // Celular colombiano: 10 dígitos y empieza por 3
  telefono: z
    .string()
    .trim()
    .regex(/^3\d{9}$/, 'Celular de 10 dígitos que empiece por 3'),

  cantidad: z.coerce
    .number({ message: 'Escribe una cantidad válida' })
    .int('Debe ser un número entero')
    .min(1, 'Mínimo 1 unidad')
    .max(50, 'Máximo 50 unidades'),

  mensaje: z.string().trim().max(300, 'Máximo 300 caracteres').optional(),
});

export type CotizacionFormInput = z.input<typeof cotizacionSchema>;
export type CotizacionFormData = z.output<typeof cotizacionSchema>;
