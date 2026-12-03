// Campo de texto conectado a react-hook-form con Controller.
// Muestra la etiqueta, el input (con borde rojo si hay error) y el mensaje
// de error que viene del esquema Zod.
import React from 'react';
import { StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { Control, Controller, FieldValues, Path } from 'react-hook-form';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '../theme';

interface FormFieldProps<T extends FieldValues>
  extends Pick<TextInputProps, 'placeholder' | 'keyboardType' | 'autoCapitalize' | 'multiline' | 'secureTextEntry' | 'maxLength'> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  control: Control<T, any, any>;
  name: Path<T>;
  label: string;
  soloDigitos?: boolean; // quita todo lo que no sea número mientras se escribe
}

export function FormField<T extends FieldValues>({
  control,
  name,
  label,
  soloDigitos = false,
  multiline = false,
  ...resto
}: FormFieldProps<T>): React.JSX.Element {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { value, onChange, onBlur }, fieldState: { error } }) => (
        <View>
          <Text style={styles.etiqueta}>{label}</Text>
          <TextInput
            {...resto}
            multiline={multiline}
            value={value === undefined || value === null ? '' : String(value)}
            onChangeText={(texto) => onChange(soloDigitos ? texto.replace(/[^0-9]/g, '') : texto)}
            onBlur={onBlur}
            placeholderTextColor={COLORS.textMuted}
            style={[styles.input, multiline && styles.inputGrande, error && styles.inputError]}
          />
          {error?.message && <Text style={styles.error}>{error.message}</Text>}
        </View>
      )}
    />
  );
}

export const formStyles = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: COLORS.background },
  contenido: { padding: SPACING.lg },
  etiqueta: {
    fontSize: TYPOGRAPHY.size.xs,
    fontWeight: TYPOGRAPHY.weight.semibold,
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    marginTop: SPACING.base,
    marginBottom: SPACING.xs,
  },
  boton: {
    backgroundColor: COLORS.accent,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    marginTop: SPACING.xl,
  },
  botonPresionado: { opacity: 0.8 },
  botonDeshabilitado: { backgroundColor: COLORS.disabled },
  botonTexto: {
    color: COLORS.textLight,
    fontSize: TYPOGRAPHY.size.base,
    fontWeight: TYPOGRAPHY.weight.semibold,
  },
});

const styles = StyleSheet.create({
  etiqueta: formStyles.etiqueta,
  input: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm + 2,
    fontSize: TYPOGRAPHY.size.base,
    color: COLORS.textPrimary,
  },
  inputGrande: { minHeight: 90, textAlignVertical: 'top' },
  inputError: { borderColor: COLORS.error },
  error: {
    color: COLORS.error,
    fontSize: TYPOGRAPHY.size.sm,
    marginTop: SPACING.xs,
  },
});
