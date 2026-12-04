import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useSQLiteContext } from 'expo-sqlite';
import { useAuth } from '../context/AuthContext';
import { cores } from '../theme';

export default function Inicio({ navigation }) {
  const db = useSQLiteContext();
  const { usuario } = useAuth();
  const [total, setTotal] = useState(0);
  const [abertos, setAbertos] = useState(0);
  const [curiosidade, setCuriosidade] = useState(null);

  // recarrega sempre que a tela volta ao foco (ex.: depois de criar um caso)
  useFocusEffect(
    useCallback(() => {
      let ativo = true;
      (async () => {
        const r = await db.getFirstAsync(
          `SELECT COUNT(*) AS total,
                  COALESCE(SUM(CASE WHEN status IN ('Aberto','Em andamento') THEN 1 ELSE 0 END), 0) AS abertos
           FROM casos WHERE usuario_id = ?`, usuario.id);
        const c = await db.getFirstAsync(
          `SELECT c.titulo, c.texto, c.artigo_base, cat.nome AS categoria
           FROM curiosidades c JOIN categorias cat ON cat.id = c.categoria_id
           ORDER BY RANDOM() LIMIT 1`);
        if (ativo) { setTotal(r.total); setAbertos(r.abertos); setCuriosidade(c); }
      })();
      return () => { ativo = false; };
    }, [db, usuario.id])
  );

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.ola}>Olá, {usuario.nome.split(' ')[0]}!</Text>
      <Text style={styles.sub}>Conheça seus direitos e registre seus casos.</Text>

      <View style={styles.linha}>
        <View style={styles.caixa}>
          <Text style={styles.numero}>{total}</Text>
          <Text style={styles.rotulo}>casos registrados</Text>
        </View>
        <View style={styles.caixa}>
          <Text style={styles.numero}>{abertos}</Text>
          <Text style={styles.rotulo}>em aberto</Text>
        </View>
      </View>

      {curiosidade && (
        <View style={styles.card}>
          <View style={styles.cardTopo}>
            <FontAwesome name="lightbulb-o" size={20} color={cores.azul} />
            <Text style={styles.cardRotulo}>VOCÊ SABIA? · {curiosidade.categoria.toUpperCase()}</Text>
          </View>
          <Text style={styles.cardTitulo}>{curiosidade.titulo}</Text>
          <Text style={styles.cardTexto}>{curiosidade.texto}</Text>
          <Text style={styles.cardArtigo}>{curiosidade.artigo_base}</Text>
        </View>
      )}

      <TouchableOpacity style={styles.botao} onPress={() => navigation.navigate('MeusCasos')}>
        <FontAwesome name="folder-open" size={16} color="#fff" style={{ marginRight: 10 }} />
        <Text style={styles.textoBotao}>Ver meus casos</Text>
      </TouchableOpacity>

      <Text style={styles.aviso}>
        Este app tem caráter informativo e não substitui orientação jurídica.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: cores.fundo, padding: 20, alignItems: 'center' },
  ola: { fontSize: 26, fontWeight: 'bold', color: cores.texto, marginTop: 10, alignSelf: 'flex-start' },
  sub: { color: cores.textoSuave, marginBottom: 20, alignSelf: 'flex-start' },
  linha: { flexDirection: 'row', width: '100%', maxWidth: 420, marginBottom: 16 },
  caixa: { flex: 1, backgroundColor: cores.card, borderWidth: 1, borderColor: cores.borda, borderRadius: 14, padding: 16, marginHorizontal: 5, alignItems: 'center' },
  numero: { color: cores.azulClaro, fontSize: 30, fontWeight: 'bold' },
  rotulo: { color: cores.textoSuave, fontSize: 12 },
  card: { width: '100%', maxWidth: 420, backgroundColor: cores.cardEscuro, borderWidth: 1, borderColor: cores.borda, borderRadius: 16, padding: 18, marginBottom: 18 },
  cardTopo: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  cardRotulo: { color: cores.azul, fontSize: 11, fontWeight: 'bold', letterSpacing: 1, marginLeft: 8 },
  cardTitulo: { color: cores.texto, fontSize: 17, fontWeight: 'bold', marginBottom: 6 },
  cardTexto: { color: cores.textoSuave, fontSize: 14, lineHeight: 21 },
  cardArtigo: { color: cores.azulClaro, fontSize: 12, fontWeight: '600', marginTop: 10 },
  botao: { flexDirection: 'row', alignItems: 'center', backgroundColor: cores.azul, paddingVertical: 14, paddingHorizontal: 26, borderRadius: 12 },
  textoBotao: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  aviso: { color: '#6b7280', fontSize: 12, textAlign: 'center', marginTop: 24 },
});
