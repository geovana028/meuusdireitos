import React from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';
import { cores } from '../theme';

export default function Campo({ rotulo, ...props }) {
  return (
    <View style={styles.grupo}>
      <Text style={styles.rotulo}>{rotulo}</Text>
      <TextInput
        style={styles.input}
        placeholderTextColor="#6b7280"
        autoCapitalize="none"
        {...props}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  grupo: { width: '100%', marginBottom: 14 },
  rotulo: { color: cores.azul, fontSize: 12, fontWeight: 'bold', letterSpacing: 1, marginBottom: 6 },
  input: {
    backgroundColor: cores.cardEscuro,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: 12,
    color: cores.texto,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
  },
});