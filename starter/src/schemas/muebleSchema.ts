// Esquema Zod del formulario de mueble (crear y editar).
// Las reglas viven aquí, en un solo lugar, y el tipo del formulario se
// deduce del esquema con z.infer (no hay interfaz escrita a mano).
import { z } from 'zod';
import { CATEGORIAS } from '../types';

export const muebleSchema = z.object({
  nombre: z
    .string()
    .trim()
    .min(1, 'El nombre es requerido')
    .min(3, 'Mínimo 3 caracteres')
    .max(80, 'Máximo 80 caracteres'),

  categoria: z.enum(CATEGORIAS, { message: 'Selecciona una categoría' }),

  // z.coerce convierte el texto del TextInput en número antes de validar
  precio: z.coerce
    .number({ message: 'Escribe un precio válido' })
    .int('Debe ser un número entero')
    .positive('Debe ser mayor que 0')
    .max(100_000_000, 'El precio es demasiado alto'),

  marca: z.string().trim().max(40, 'Máximo 40 caracteres').optional(),

  // Opcional: acepta vacío o una URL válida
  imagen: z.string().trim().url('URL inválida').optional().or(z.literal('')),

  descripcion: z.string().trim().max(500, 'Máximo 500 caracteres').optional(),

  enStock: z.boolean(),
});

// Lo que escribe la persona (el precio todavía es texto) y lo que sale ya validado
export type MuebleFormInput = z.input<typeof muebleSchema>;
export type MuebleFormData = z.output<typeof muebleSchema>;
