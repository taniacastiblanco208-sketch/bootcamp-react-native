// Tipos del dominio: tienda de muebles.

// Lista de categorías (sirve para mostrar opciones en el formulario
// y para validar con Zod). "as const" la deja como lista fija.
export const CATEGORIAS = ['Sala', 'Comedor', 'Dormitorio', 'Oficina'] as const;

// Categorías posibles de un mueble (se deduce de la lista de arriba)
export type CategoriaMueble = (typeof CATEGORIAS)[number];

// Un mueble del catálogo (el formato que usa toda la app)
export interface Mueble {
  id: string;
  nombre: string;
  categoria: CategoriaMueble;
  material?: string; // no todas las fuentes de datos lo traen
  marca?: string;
  descripcion?: string;
  precio: number; // en pesos colombianos (COP)
  imagen: string; // URL de la foto
  enStock: boolean;
}

// Así responde la API (DummyJSON) para cada producto.
// Solo declaramos los campos que usamos.
export interface ProductoApi {
  id: number;
  title: string;
  description?: string;
  price: number; // en dólares
  stock?: number;
  brand?: string;
  tags?: string[];
  thumbnail?: string;
}
