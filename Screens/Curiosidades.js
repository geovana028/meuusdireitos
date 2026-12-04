import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { useSQLiteContext } from 'expo-sqlite';
import * as Speech from 'expo-speech';
import { cores } from '../theme';

export default function Curiosidades() {
  const db = useSQLiteContext();
  const [categorias, setCategorias] = useState([]);
  const [filtro, setFiltro] = useState(null); // null = todas
  const [itens, setItens] = useState([]);
  const [lendoId, setLendoId] = useState(null);

  useEffect(() => {
    db.getAllAsync('SELECT id, nome FROM categorias ORDER BY nome').then(setCategorias);
    return () => { Speech.stop(); }; // para a leitura ao sair da tela
  }, [db]);

  useEffect(() => {
    db.getAllAsync(
      `SELECT c.id, c.titulo, c.texto, c.artigo_base, cat.nome AS categoria, cat.icone
       FROM curiosidades c JOIN categorias cat ON cat.id = c.categoria_id
       WHERE (? IS NULL OR c.categoria_id = ?) ORDER BY c.id`,
      [filtro, filtro]
    ).then(setItens);
  }, [db, filtro]);

  function ouvir(item) {
    Speech.stop();
    setLendoId(item.id);
    Speech.speak(`${item.titulo}. ${item.texto} Base legal: ${item.artigo_base}.`, {
      language: 'pt-BR',
      rate: 0.9,
      onDone: () => setLendoId(null),
      onStopped: () => setLendoId(null),
      onError: () => setLendoId(null),
    });
  }

  function parar() {
    Speech.stop();
    setLendoId(null);
  }

  const chips = [{ id: null, nome: 'Todas' }, ...categorias];

  return (
    <View style={styles.container}>
      <View>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={chips}
          keyExtractor={(c) => String(c.id)}
          contentContainerStyle={styles.chips}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.chip, filtro === item.id && styles.chipAtivo]}
              onPress={() => { parar(); setFiltro(item.id); }}
            >
              <Text style={[styles.chipTexto, filtro === item.id && { color: '#fff' }]}>{item.nome}</Text>
            </TouchableOpacity>
          )}
        />
      </View>

      <FlatList
        data={itens}
        keyExtractor={(i) => String(i.id)}
        contentContainerStyle={{ padding: 16 }}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.topo}>
              <FontAwesome name={item.icone} size={18} color={cores.azul} />
              <Text style={styles.categoria}>{item.categoria.toUpperCase()}</Text>
            </View>
            <Text style={styles.titulo}>{item.titulo}</Text>
            <Text style={styles.texto}>{item.texto}</Text>
            <Text style={styles.artigo}>{item.artigo_base}</Text>

            <TouchableOpacity
              style={[styles.botaoVoz, lendoId === item.id && { backgroundColor: cores.erro }]}
              onPress={() => (lendoId === item.id ? parar() : ouvir(item))}
            >
              <FontAwesome name={lendoId === item.id ? 'stop' : 'volume-up'} size={14} color="#fff" style={{ marginRight: 8 }} />
              <Text style={styles.textoVoz}>{lendoId === item.id ? 'Parar leitura' : 'Ouvir'}</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: cores.fundo },
  chips: { paddingHorizontal: 12, paddingVertical: 12 },
  chip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: cores.borda, marginRight: 8 },
  chipAtivo: { backgroundColor: cores.azul, borderColor: cores.azul },
  chipTexto: { color: cores.textoSuave, fontWeight: '600' },
  card: { backgroundColor: cores.cardEscuro, borderWidth: 1, borderColor: cores.borda, borderRadius: 16, padding: 18, marginBottom: 14 },
  topo: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  categoria: { color: cores.azul, fontSize: 11, fontWeight: 'bold', letterSpacing: 1, marginLeft: 8 },
  titulo: { color: cores.texto, fontSize: 17, fontWeight: 'bold', marginBottom: 6 },
  texto: { color: cores.textoSuave, fontSize: 14, lineHeight: 21 },
  artigo: { color: cores.azulClaro, fontSize: 12, fontWeight: '600', marginTop: 10 },
  botaoVoz: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', backgroundColor: cores.azul, paddingVertical: 8, paddingHorizontal: 16, borderRadius: 20, marginTop: 14 },
  textoVoz: { color: '#fff', fontWeight: 'bold', fontSize: 13 },
});
