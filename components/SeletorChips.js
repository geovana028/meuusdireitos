import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { cores } from '../theme';

export default function SeletorChips({ opcoes, valor, onChange }) {
  return (
    <View style={styles.linha}>
      {opcoes.map((o) => {
        const ativo = valor === o.id;
        const cor = o.cor || cores.azul;
        return (
          <TouchableOpacity
            key={o.id}
            onPress={() => onChange(o.id)}
            style={[styles.chip, { borderColor: cor }, ativo && { backgroundColor: cor }]}
          >
            <Text style={[styles.texto, { color: ativo ? '#fff' : cor }]}>{o.label}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  linha: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  chip: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 20, borderWidth: 1 },
  texto: { fontWeight: 'bold', fontSize: 13 },
});