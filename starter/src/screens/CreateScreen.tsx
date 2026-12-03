// Formulario para crear o editar un mueble.
// Usa react-hook-form (useForm + Controller) y valida con Zod (zodResolver).
// Sin params crea un mueble; con params.id edita el que ya existe.
import React, { useEffect } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { FormField, formStyles } from '../components/FormField';
import { useCreateMueble } from '../hooks/useCreateMueble';
import { useMueble } from '../hooks/useMuebles';
import { useUpdateMueble } from '../hooks/useUpdateMueble';
import { HomeCreateProps } from '../navigation/types';
import {
  MuebleFormData,
  MuebleFormInput,
  muebleSchema,
} from '../schemas/muebleSchema';
import { mensajeDeError } from '../services/api';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '../theme';
import { CATEGORIAS } from '../types';

const VALORES_INICIALES: MuebleFormInput = {
  nombre: '',
  categoria: 'Sala',
  precio: '',
  marca: '',
  imagen: '',
  descripcion: '',
  enStock: true,
};

export function CreateScreen({ navigation, route }: HomeCreateProps): React.JSX.Element {
  const id = route.params?.id;
  const editando = id !== undefined;

  // En modo edición traemos el mueble para rellenar el formulario
  const { data: existente } = useMueble(id ?? '');

  const crear = useCreateMueble();
  const editar = useUpdateMueble();
  const guardando = crear.isPending || editar.isPending;

  // Tres tipos: lo que se escribe, el contexto y lo que sale ya validado
  const { control, handleSubmit, reset } = useForm<MuebleFormInput, unknown, MuebleFormData>({
    resolver: zodResolver(muebleSchema),
    defaultValues: VALORES_INICIALES,
  });

  // Al llegar el mueble a editar, rellenamos los campos
  useEffect(() => {
    if (!existente) return;
    reset({
      nombre: existente.nombre,
      categoria: existente.categoria,
      precio: String(existente.precio),
      marca: existente.marca ?? '',
      imagen: existente.imagen,
      descripcion: existente.descripcion ?? '',
      enStock: existente.enStock,
    });
    // Solo al cargar el mueble: no queremos pisar lo que la persona va escribiendo
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [existente?.id]);

  // Se ejecuta solo si Zod aprobó todos los campos
  const onValid = (datos: MuebleFormData): void => {
    if (editando) {
      if (!existente) return;
      editar.mutate(
        { base: existente, datos },
        {
          onSuccess: () => {
            Alert.alert('Mueble actualizado', 'Los cambios quedaron guardados.');
            navigation.goBack();
          },
          onError: (error) => Alert.alert('No se pudo actualizar', mensajeDeError(error)),
        }
      );
      return;
    }
    crear.mutate(datos, {
      onSuccess: () => {
        Alert.alert('Mueble creado', 'Ya aparece en tu catálogo.');
        navigation.goBack();
      },
      onError: (error) => Alert.alert('No se pudo crear', mensajeDeError(error)),
    });
  };

  return (
    <KeyboardAvoidingView
      style={formStyles.contenedor}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={formStyles.contenido} keyboardShouldPersistTaps="handled">
        <FormField control={control} name="nombre" label="Nombre" placeholder="Ej: Sofá cama 2 puestos" />

        <FormField
          control={control}
          name="precio"
          label="Precio (COP)"
          placeholder="Ej: 950000"
          keyboardType="numeric"
          soloDigitos
        />

        <Text style={formStyles.etiqueta}>Categoría</Text>
        <Controller
          control={control}
          name="categoria"
          render={({ field: { value, onChange }, fieldState: { error } }) => (
            <View>
              <View style={styles.categorias}>
                {CATEGORIAS.map((c) => (
                  <Pressable
                    key={c}
                    onPress={() => onChange(c)}
                    style={[styles.chip, value === c && styles.chipActivo]}
                  >
                    <Text style={[styles.chipTexto, value === c && styles.chipTextoActivo]}>
                      {c}
                    </Text>
                  </Pressable>
                ))}
              </View>
              {error?.message && <Text style={styles.error}>{error.message}</Text>}
            </View>
          )}
        />

        <FormField control={control} name="marca" label="Marca (opcional)" placeholder="Ej: Muebles Albura" />

        <FormField
          control={control}
          name="imagen"
          label="URL de la imagen (opcional)"
          placeholder="https://..."
          keyboardType="url"
          autoCapitalize="none"
        />

        <FormField
          control={control}
          name="descripcion"
          label="Descripción"
          placeholder="Material, medidas, detalles..."
          multiline
        />

        <Controller
          control={control}
          name="enStock"
          render={({ field: { value, onChange } }) => (
            <View style={styles.filaStock}>
              <Text style={styles.textoStock}>{value ? 'En stock' : 'Agotado'}</Text>
              <Switch
                value={value}
                onValueChange={onChange}
                trackColor={{ true: COLORS.accent, false: COLORS.disabled }}
              />
            </View>
          )}
        />

        <Pressable
          onPress={() => {
            void handleSubmit(onValid)();
          }}
          disabled={guardando || (editando && !existente)}
          style={({ pressed }) => [
            formStyles.boton,
            pressed && formStyles.botonPresionado,
            (guardando || (editando && !existente)) && formStyles.botonDeshabilitado,
          ]}
        >
          <Text style={formStyles.botonTexto}>
            {guardando ? 'Guardando...' : editando ? 'Guardar cambios' : 'Crear mueble'}
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  categorias: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  chip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  chipActivo: { backgroundColor: COLORS.accent, borderColor: COLORS.accent },
  chipTexto: { fontSize: TYPOGRAPHY.size.sm, color: COLORS.textPrimary },
  chipTextoActivo: { color: COLORS.textLight, fontWeight: TYPOGRAPHY.weight.semibold },
  error: { color: COLORS.error, fontSize: TYPOGRAPHY.size.sm, marginTop: SPACING.xs },
  filaStock: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: SPACING.base,
  },
  textoStock: {
    fontSize: TYPOGRAPHY.size.base,
    fontWeight: TYPOGRAPHY.weight.semibold,
    color: COLORS.textPrimary,
  },
});
