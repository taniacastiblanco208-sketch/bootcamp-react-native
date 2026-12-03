# Tienda de Muebles — React Native (Expo SDK 57)

App móvil de una tienda de muebles, construida semana a semana (bootcamp React Native).

## Requisitos
- Node >=22.13.0
- pnpm **10.28.0** (fijo; con `corepack enable` se activa solo por `packageManager`)
- Expo Go 58 en el celular

## Ejecutar
> Desde la semana 07 la app usa MMKV, que necesita código nativo: **ya no funciona con Expo Go**.
> Hay que compilar un *development build* (ver «Semana 07» más abajo).

```bash
corepack enable
cd starter        # la app vive en la carpeta starter/
pnpm install
pnpm start        # escanea el QR con Expo Go
pnpm typecheck
```

## Ramas
`main` está vacío. Cada semana es una rama apilada sobre la anterior:
`week-01` → `week-02` → … → `week-18`.

| Rama | Contenido |
| --- | --- |
| week-01 | Core Components y Flexbox: catálogo de tarjetas |
| week-02 | Listas, Inputs y Estilos: FlatList, búsqueda en vivo y tema |
| week-03 | React Navigation 7: pestañas, stack anidado, detalle con params y favoritos |
| week-04 | Estado global con Zustand: guardados compartidos, badge en tiempo real |
| week-05 | Networking con Axios y TanStack Query: catálogo desde una API, detalle, crear y eliminar mueble |
| week-06 | Formularios con React Hook Form + Zod: crear y editar mueble, solicitar cotización |
| week-07 | Persistencia local: preferencias (MMKV), caché offline (AsyncStorage) y código de acceso (SecureStore) |

## API (semana 5)
El catálogo se lee de [DummyJSON](https://dummyjson.com) (`/products/category/furniture`).
Para usar otra API, crea `starter/.env.local` con `EXPO_PUBLIC_API_URL=https://tu-api.com`
(ese archivo no se sube a GitHub). Los precios de DummyJSON vienen en dólares y se
convierten a pesos con un valor fijo de práctica.

## Semana 07 — Persistencia local

Dominio: tienda de muebles. Cada tipo de dato usa el almacenamiento que le corresponde:

| Dato | Almacenamiento | Dónde |
| --- | --- | --- |
| Preferencias del catálogo (ordenar por, orden, modo compacto, muebles por página) | **MMKV** | `src/hooks/usePreferences.ts`, `src/storage/mmkv.ts` |
| Muebles guardados («Guardados») | **MMKV** (Zustand `persist`) | `src/stores/savedStore.ts` |
| Caché offline del catálogo (banner «Sin conexión») | **AsyncStorage** | `src/hooks/useMuebles.ts` |
| Muebles creados, editados y eliminados | **AsyncStorage** (Zustand `persist`) | `src/stores/catalogStore.ts` |
| Código de acceso de administrador | **Expo SecureStore** (cifrado) | `src/services/codigoService.ts`, pestaña **Ajustes** |

Las preferencias se cambian en la pestaña **Ajustes** y se aplican al instante en el catálogo, sin botón de guardar.

### Ejecutar (development build, Android)

```bash
cd starter
pnpm install
pnpm expo run:android   # compila e instala la app; requiere Android Studio y un emulador o celular con depuración USB
pnpm start              # en las siguientes sesiones basta con esto
```
