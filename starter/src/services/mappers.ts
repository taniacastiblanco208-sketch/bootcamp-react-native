// Convierte lo que responde la API al formato de nuestra app (Mueble).
import { MuebleFormData } from '../schemas/muebleSchema';
import { CategoriaMueble, Mueble, ProductoApi } from '../types';

// La API cobra en dólares; para practicar lo pasamos a pesos con un valor fijo.
// (Es aproximado: no es una tasa de cambio real.)
export const COP_POR_USD = 4000;

// La API no trae nuestras categorías, así que las deducimos de palabras clave.
// Se revisa en orden: la primera que coincida gana.
const REGLAS: Array<[string, CategoriaMueble]> = [
  ['dormitorio', 'Dormitorio'],
  ['bed', 'Dormitorio'],
  ['oficina', 'Oficina'],
  ['chair', 'Oficina'],
  ['desk', 'Oficina'],
  ['comedor', 'Comedor'],
  ['table', 'Comedor'],
];

function deducirCategoria(producto: ProductoApi): CategoriaMueble {
  const texto = `${producto.title} ${(producto.tags ?? []).join(' ')}`.toLowerCase();
  const regla = REGLAS.find(([palabra]) => texto.includes(palabra));
  return regla ? regla[1] : 'Sala'; // si nada coincide, lo dejamos en Sala
}

export function aMueble(producto: ProductoApi): Mueble {
  return {
    id: String(producto.id),
    nombre: producto.title,
    categoria: deducirCategoria(producto),
    marca: producto.brand,
    descripcion: producto.description,
    precio: Math.round(producto.price * COP_POR_USD),
    imagen: producto.thumbnail ?? '',
    enStock: (producto.stock ?? 0) > 0,
  };
}

// Imagen de relleno para muebles creados sin foto
export const IMAGEN_POR_DEFECTO = 'https://placehold.co/600x400.png?text=Mueble';

// Convierte lo que salió del formulario (ya validado por Zod) en un Mueble.
// Si se está editando, "base" conserva los campos que el formulario no toca.
export function deFormulario(datos: MuebleFormData, id: string, base?: Mueble): Mueble {
  return {
    ...base,
    id,
    nombre: datos.nombre,
    categoria: datos.categoria,
    marca: datos.marca || undefined,
    descripcion: datos.descripcion || undefined,
    precio: datos.precio,
    imagen: datos.imagen || base?.imagen || IMAGEN_POR_DEFECTO,
    enStock: datos.enStock,
  };
}
