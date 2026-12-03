// Pantalla de ajustes.
//  - Preferencias de la lista: se guardan con MMKV, cambian al instante y
//    no tienen botón "Guardar".
//  - Seguridad: el código de acceso de administrador se guarda cifrado con
//    Expo SecureStore y nunca se muestra en pantalla.
import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { FormField } from '../components/FormField';
import {
  OPCIONES_POR_PAGINA,
  SortBy,
  SortOrder,
  usePreferences,
} from '../hooks/usePreferences';
import { CodigoFormData, codigoSchema } from '../schemas/codigoSchema';
import { borrarCodigo, guardarCodigo, leerCodigo } from '../services/codigoService';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '../theme';

const CRITERIOS: Array<{ valor: SortBy; texto: string }> = [
  { valor: 'nombre', texto: 'Nombre' },
  { valor: 'precio', texto: 'Precio' },
];

const ORDENES: Array<{ valor: SortOrder; texto: string }> = [
  { valor: 'asc', texto: 'Ascendente' },
  { valor: 'desc', texto: 'Descendente' },
];

export function SettingsScreen(): React.JSX.Element {
  const {
    sortBy,
    setSortBy,
    sortOrder,
    setSortOrder,
    compactMode,
    setCompactMode,
    itemsPerPage,
    setItemsPerPage,
  } = usePreferences();

  // Longitud del código guardado (null = todavía no se sabe / no hay código)
  const [longitudCodigo, setLongitudCodigo] = useState<number | null>(null);

  const { control, handleSubmit, reset } = useForm<CodigoFormData>({
    resolver: zodResolver(codigoSchema),
    defaultValues: { codigo: '' },
  });

  // Al abrir la pantalla comprobamos si ya hay un código guardado
  const revisarCodigo = useCallback(async (): Promise<void> => {
    try {
      const codigo = await leerCodigo();
      setLongitudCodigo(codigo ? codigo.length : null);
    } catch {
      setLongitudCodigo(null);
    }
  }, []);

  useEffect(() => {
    void revisarCodigo();
  }, [revisarCodigo]);

  const onGuardar = async ({ codigo }: CodigoFormData): Promise<void> => {
    try {
      await guardarCodigo(codigo);
      reset({ codigo: '' }); // limpiamos el campo: el valor ya no se muestra
      await revisarCodigo();
      Alert.alert('Código guardado', 'Se almacenó cifrado en este dispositivo.');
    } catch {
      Alert.alert('No se pudo guardar', 'Inténtalo de nuevo.');
    }
  };

  const onEliminar = (): void => {
    Alert.alert('Eliminar código', '¿Seguro que quieres borrar el código de acceso?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: () => {
          void (async () => {
            await borrarCodigo();
            await revisarCodigo();
          })();
        },
      },
    ]);
  };

  return (
    <ScrollView style={styles.contenedor} contentContainerStyle={styles.contenido}>
      {/* ───────── Preferencias (MMKV) ───────── */}
      <Text style={styles.seccion}>Catálogo</Text>
      <Text style={styles.ayuda}>
        Se guardan en el dispositivo al instante, sin botón de guardar.
      </Text>

      <View style={styles.tarjeta}>
        <Text style={styles.etiqueta}>Ordenar por</Text>
        <View style={styles.opciones}>
          {CRITERIOS.map((o) => (
            <Pressable
              key={o.valor}
              onPress={() => setSortBy(o.valor)}
              style={[styles.opcion, sortBy === o.valor && styles.opcionActiva]}
            >
              <Text style={[styles.opcionTexto, sortBy === o.valor && styles.opcionTextoActivo]}>
                {o.texto}
              </Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.etiqueta}>Orden</Text>
        <View style={styles.opciones}>
          {ORDENES.map((o) => (
            <Pressable
              key={o.valor}
              onPress={() => setSortOrder(o.valor)}
              style={[styles.opcion, sortOrder === o.valor && styles.opcionActiva]}
            >
              <Text
                style={[styles.opcionTexto, sortOrder === o.valor && styles.opcionTextoActivo]}
              >
                {o.texto}
              </Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.etiqueta}>Muebles por página</Text>
        <View style={styles.opciones}>
          {OPCIONES_POR_PAGINA.map((n) => (
            <Pressable
              key={n}
              onPress={() => setItemsPerPage(n)}
              style={[styles.opcion, itemsPerPage === n && styles.opcionActiva]}
            >
              <Text style={[styles.opcionTexto, itemsPerPage === n && styles.opcionTextoActivo]}>
                {n}
              </Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.filaSwitch}>
          <View style={styles.filaSwitchTextos}>
            <Text style={styles.etiquetaFuerte}>Modo compacto</Text>
            <Text style={styles.descripcion}>Tarjetas sin foto y con menos datos</Text>
          </View>
          <Switch
            value={compactMode}
            onValueChange={setCompactMode}
            trackColor={{ true: COLORS.accent, false: COLORS.disabled }}
          />
        </View>
      </View>

      {/* ───────── Seguridad (SecureStore) ───────── */}
      <Text style={[styles.seccion, styles.seccionSeparada]}>Seguridad</Text>
      <Text style={styles.ayuda}>
        El código de acceso de administrador se guarda cifrado (Keystore en Android,
        Keychain en iOS). Nunca se muestra en pantalla.
      </Text>

      <View style={styles.tarjeta}>
        <Text style={styles.estado}>
          {longitudCodigo !== null
            ? `Código guardado  ${'•'.repeat(longitudCodigo)}`
            : 'No hay un código guardado'}
        </Text>

        <FormField
          control={control}
          name="codigo"
          label={longitudCodigo !== null ? 'Cambiar código' : 'Nuevo código'}
          placeholder="De 4 a 8 dígitos"
          keyboardType="numeric"
          secureTextEntry
          maxLength={8}
          soloDigitos
        />

        <Pressable
          onPress={() => {
            void handleSubmit(onGuardar)();
          }}
          style={({ pressed }) => [styles.boton, pressed && styles.botonPresionado]}
        >
          <Text style={styles.botonTexto}>Guardar código</Text>
        </Pressable>

        {longitudCodigo !== null && (
          <Pressable
            onPress={onEliminar}
            style={({ pressed }) => [styles.botonEliminar, pressed && styles.botonPresionado]}
          >
            <Text style={styles.botonEliminarTexto}>Eliminar código</Text>
          </Pressable>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: COLORS.background },
  contenido: { padding: SPACING.lg, paddingBottom: SPACING.xxl },
  seccion: {
    fontSize: TYPOGRAPHY.size.lg,
    fontWeight: TYPOGRAPHY.weight.bold,
    color: COLORS.textPrimary,
  },
  seccionSeparada: { marginTop: SPACING.xl },
  ayuda: {
    fontSize: TYPOGRAPHY.size.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
    marginBottom: SPACING.md,
  },
  tarjeta: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: SPACING.base,
  },
  etiqueta: {
    fontSize: TYPOGRAPHY.size.xs,
    fontWeight: TYPOGRAPHY.weight.semibold,
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    marginTop: SPACING.md,
    marginBottom: SPACING.sm,
  },
  etiquetaFuerte: {
    fontSize: TYPOGRAPHY.size.base,
    fontWeight: TYPOGRAPHY.weight.semibold,
    color: COLORS.textPrimary,
  },
  descripcion: { fontSize: TYPOGRAPHY.size.sm, color: COLORS.textSecondary },
  opciones: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  opcion: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  opcionActiva: { backgroundColor: COLORS.accent, borderColor: COLORS.accent },
  opcionTexto: { fontSize: TYPOGRAPHY.size.sm, color: COLORS.textPrimary },
  opcionTextoActivo: { color: COLORS.textLight, fontWeight: TYPOGRAPHY.weight.semibold },
  filaSwitch: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: SPACING.lg,
  },
  filaSwitchTextos: { flex: 1, marginRight: SPACING.md },
  estado: {
    fontSize: TYPOGRAPHY.size.base,
    fontWeight: TYPOGRAPHY.weight.semibold,
    color: COLORS.textPrimary,
  },
  boton: {
    backgroundColor: COLORS.accent,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    marginTop: SPACING.lg,
  },
  botonPresionado: { opacity: 0.8 },
  botonTexto: {
    color: COLORS.textLight,
    fontSize: TYPOGRAPHY.size.base,
    fontWeight: TYPOGRAPHY.weight.semibold,
  },
  botonEliminar: {
    borderWidth: 1,
    borderColor: COLORS.error,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    marginTop: SPACING.md,
  },
  botonEliminarTexto: {
    color: COLORS.error,
    fontSize: TYPOGRAPHY.size.base,
    fontWeight: TYPOGRAPHY.weight.semibold,
  },
});
