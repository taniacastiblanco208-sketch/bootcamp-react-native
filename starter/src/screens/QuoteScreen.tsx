// Formulario "Solicitar cotización" de un mueble (react-hook-form + Zod).
import React from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text } from 'react-native';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { FormField, formStyles } from '../components/FormField';
import { HomeQuoteProps } from '../navigation/types';
import {
  CotizacionFormData,
  CotizacionFormInput,
  cotizacionSchema,
} from '../schemas/cotizacionSchema';

const formatearPrecio = (valor: number): string => `$ ${valor.toLocaleString('es-CO')}`;

export function QuoteScreen({ navigation, route }: HomeQuoteProps): React.JSX.Element {
  const { name, precio } = route.params;

  const { control, handleSubmit, formState } = useForm<
    CotizacionFormInput,
    unknown,
    CotizacionFormData
  >({
    resolver: zodResolver(cotizacionSchema),
    defaultValues: { nombre: '', email: '', telefono: '', cantidad: '1', mensaje: '' },
  });

  // Se ejecuta solo si Zod aprobó todos los campos
  const onValid = (datos: CotizacionFormData): void => {
    const total = precio * datos.cantidad;
    Alert.alert(
      'Cotización enviada',
      `${datos.cantidad} × ${name}\nTotal estimado: ${formatearPrecio(total)}\n\nTe contactaremos al ${datos.telefono}.`
    );
    navigation.goBack();
  };

  return (
    <KeyboardAvoidingView
      style={formStyles.contenedor}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={formStyles.contenido} keyboardShouldPersistTaps="handled">
        <Text style={formStyles.etiqueta}>{name}</Text>
        <Text style={{ color: '#6D4C41', fontWeight: '700', fontSize: 20 }}>
          {formatearPrecio(precio)} c/u
        </Text>

        <FormField control={control} name="nombre" label="Tu nombre" placeholder="Nombre completo" />
        <FormField
          control={control}
          name="email"
          label="Correo"
          placeholder="tucorreo@ejemplo.com"
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <FormField
          control={control}
          name="telefono"
          label="Celular"
          placeholder="3001234567"
          keyboardType="phone-pad"
          soloDigitos
        />
        <FormField
          control={control}
          name="cantidad"
          label="Cantidad"
          keyboardType="numeric"
          soloDigitos
        />
        <FormField
          control={control}
          name="mensaje"
          label="Mensaje (opcional)"
          placeholder="Medidas, color, fecha de entrega..."
          multiline
        />

        <Pressable
          onPress={() => {
            void handleSubmit(onValid)();
          }}
          disabled={formState.isSubmitting}
          style={({ pressed }) => [formStyles.boton, pressed && formStyles.botonPresionado]}
        >
          <Text style={formStyles.botonTexto}>Enviar cotización</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
