import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useSQLiteContext } from 'expo-sqlite';
import { useAuth } from '../context/AuthContext';
import { cores } from '../theme';

export default function Perfil() {
  const db = useSQLiteContext();
  const { usuario, sair } = useAuth();
  const [porStatus, setPorStatus] = useState([]);

  useFocusEffect(
    useCallback(() => {
      db.getAllAsync(
        'SELECT status, COUNT(*) AS qtd FROM casos WHERE usuario_id = ? GROUP BY status',
        usuario.id
      ).then(setPorStatus);
    }, [db, usuario.id])
  );

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <FontAwesome name="user-circle" size={70} color={cores.azul} />
        <Text style={styles.nome}>{usuario.nome}</Text>
        <Text style={styles.email}>{usuario.email}</Text>

        <Text style={styles.rotulo}>MEUS CASOS POR STATUS</Text>
        {porStatus.length === 0
          ? <Text style={styles.vazio}>Nenhum caso registrado ainda.</Text>
          : porStatus.map((s) => (
              <Text key={s.status} style={styles.linha}>{s.status}: <Text style={styles.forte}>{s.qtd}</Text></Text>
            ))}

        <TouchableOpacity style={styles.botaoSair} onPress={sair}>
          <FontAwesome name="sign-out" size={16} color="#fff" style={{ marginRight: 8 }} />
          <Text style={styles.textoSair}>Sair</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: cores.fundo, alignItems: 'center', justifyContent: 'center', padding: 20 },
  card: { width: '100%', maxWidth: 380, backgroundColor: '#0e253d', borderRadius: 20, padding: 28, alignItems: 'center' },
  nome: { color: cores.texto, fontSize: 22, fontWeight: 'bold', marginTop: 12 },
  email: { color: cores.textoSuave, marginBottom: 22 },
  rotulo: { color: cores.azul, fontSize: 12, fontWeight: 'bold', letterSpacing: 1, marginBottom: 8 },
  vazio: { color: cores.textoSuave, fontSize: 14 },
  linha: { color: cores.textoSuave, fontSize: 15, marginBottom: 2 },
  forte: { color: cores.texto, fontWeight: 'bold' },
  botaoSair: { flexDirection: 'row', alignItems: 'center', backgroundColor: cores.erro, paddingVertical: 10, paddingHorizontal: 24, borderRadius: 20, marginTop: 26 },
  textoSair: { color: '#fff', fontWeight: 'bold' },
});
