// Instancia global de MMKV para toda la app.
// Importa `storage` desde aquí en cualquier hook, store o pantalla.
// ⚠️ Requiere build nativo (pnpm expo run:android): no funciona con Expo Go.
import { createMMKV } from 'react-native-mmkv';

export const storage = createMMKV({ id: 'tienda-muebles' });
