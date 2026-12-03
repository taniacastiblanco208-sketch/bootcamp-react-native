// Código de acceso de administrador, guardado cifrado con Expo SecureStore
// (Keychain en iOS, Keystore en Android). Es el dato sensible de la tienda.
// Nunca se guarda en AsyncStorage ni en MMKV: no están cifrados.
import * as SecureStore from 'expo-secure-store';

const CODIGO_KEY = 'sec_codigo_admin';

export async function guardarCodigo(codigo: string): Promise<void> {
  await SecureStore.setItemAsync(CODIGO_KEY, codigo);
}

// Devuelve el código o null si no hay ninguno guardado
export async function leerCodigo(): Promise<string | null> {
  return SecureStore.getItemAsync(CODIGO_KEY);
}

export async function borrarCodigo(): Promise<void> {
  await SecureStore.deleteItemAsync(CODIGO_KEY);
}
