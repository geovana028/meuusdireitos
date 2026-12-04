import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useSQLiteContext } from 'expo-sqlite';
import { useAuth } from '../context/AuthContext';
import { cores } from '../theme';

export default function MeusCasos({ navigation }) {
  const db = useSQLiteContext();
  const { usuario } = useAuth();
  const [casos, setCasos] = useState([]);

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const lista = await db.getAllAsync(
          `SELECT c.id, c.titulo, c.status, c.data_ocorrido, cat.nome AS categoria, cat.icone
           FROM casos c JOIN categorias cat ON cat.id = c.categoria_id
           WHERE c.usuario_id = ? ORDER BY c.id DESC`, usuario.id);
        setCasos(lista);
      })();
    }, [db, usuario.id])
  );

  return (
    <FlatList
      style={{ backgroundColor: cores.fundo }}
      contentContainerStyle={styles.lista}
      data={casos}
      keyExtractor={(item) => String(item.id)}
      ListHeaderComponent={
        <TouchableOpacity
          style={styles.botaoNovo}
          onPress={() => navigation.navigate('FormCaso', {})}
        >
          <Text style={styles.botaoNovoTexto}>+ Novo caso</Text>
        </TouchableOpacity>
      }
      ListEmptyComponent={
        <View style={styles.vazio}>
          <FontAwesome name="folder-open-o" size={50} color={cores.borda} />
          <Text style={styles.vazioTexto}>Você ainda não registrou nenhum caso.</Text>
        </View>
      }
      renderItem={({ item }) => (
        <TouchableOpacity
          style={styles.card}
          onPress={() => navigation.navigate('DetalheCaso', { id: item.id })}
        >
          <FontAwesome name={item.icone} size={22} color={cores.azul} />
          <View style={{ marginLeft: 14, flex: 1 }}>
            <Text style={styles.titulo}>{item.titulo}</Text>
            <Text style={styles.meta}>{item.categoria} · {item.status}</Text>
          </View>
        </TouchableOpacity>
      )}
    />
  );
}

const styles = StyleSheet.create({
  lista: { flexGrow: 1, padding: 16 },
  botaoNovo: { backgroundColor: cores.azul, padding: 14, borderRadius: 12, alignItems: 'center', marginBottom: 16 },
  botaoNovoTexto: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  vazio: { flex: 1, alignItems: 'center', justifyContent: 'center', marginTop: 80 },
  vazioTexto: { color: cores.textoSuave, marginTop: 14 },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: cores.card, borderWidth: 1, borderColor: cores.borda, borderRadius: 14, padding: 16, marginBottom: 12 },
  titulo: { color: cores.texto, fontSize: 16, fontWeight: 'bold' },
  meta: { color: cores.textoSuave, fontSize: 12, marginTop: 2 },
});