import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useSQLiteContext } from 'expo-sqlite';
import * as Speech from 'expo-speech';
import SeletorChips from '../components/SeletorChips';
import { useAuth } from '../context/AuthContext';
import { cores, STATUS, corStatus } from '../theme';

export default function DetalheCaso({ route, navigation }) {
  const { id } = route.params;
  const db = useSQLiteContext();
  const { usuario } = useAuth();

  const [caso, setCaso] = useState(null);
  const [carregado, setCarregado] = useState(false);
  const [relacionadas, setRelacionadas] = useState([]);
  const [lendo, setLendo] = useState(false);
  const [confirmando, setConfirmando] = useState(false);

  // recarrega ao voltar da tela de edição
  useFocusEffect(
    useCallback(() => {
      let ativo = true;
      (async () => {
        const c = await db.getFirstAsync(
          `SELECT c.*, cat.nome AS categoria, cat.icone
           FROM casos c JOIN categorias cat ON cat.id = c.categoria_id
           WHERE c.id = ? AND c.usuario_id = ?`, id, usuario.id);
        if (!ativo) return;
        setCaso(c);
        setCarregado(true);
        if (c) {
          const r = await db.getAllAsync(
            'SELECT id, titulo, texto, artigo_base FROM curiosidades WHERE categoria_id = ?', c.categoria_id);
          if (ativo) setRelacionadas(r);
        }
      })();
      return () => { ativo = false; Speech.stop(); };
    }, [db, id, usuario.id])
  );

  function ouvir() {
    Speech.stop();
    setLendo(true);
    const texto =
      `${caso.titulo}. Categoria: ${caso.categoria}. Situação: ${caso.status}. ` +
      (caso.data_ocorrido ? `Data: ${caso.data_ocorrido}. ` : '') +
      (caso.local ? `Local: ${caso.local}. ` : '') +
      caso.descricao;
    Speech.speak(texto, {
      language: 'pt-BR',
      rate: 0.9,
      onDone: () => setLendo(false),
      onStopped: () => setLendo(false),
      onError: () => setLendo(false),
    });
  }

  function parar() {
    Speech.stop();
    setLendo(false);
  }

  async function mudarStatus(novo) {
    await db.runAsync('UPDATE casos SET status = ? WHERE id = ? AND usuario_id = ?', novo, id, usuario.id);
    setCaso({ ...caso, status: novo });
  }

  async function excluir() {
    Speech.stop();
    await db.runAsync('DELETE FROM casos WHERE id = ? AND usuario_id = ?', id, usuario.id);
    navigation.goBack();
  }

  if (!carregado) {
    return (
      <View style={[styles.container, { justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color={cores.azul} />
      </View>
    );
  }
  if (!caso) {
    return (
      <View style={[styles.container, { justifyContent: 'center' }]}>
        <Text style={{ color: cores.textoSuave }}>Caso não encontrado.</Text>
      </View>
    );
  }

  return (
    <ScrollView style={{ backgroundColor: cores.fundo }} contentContainerStyle={styles.container}>
      <View style={styles.conteudo}>
        <View style={[styles.badge, { backgroundColor: corStatus[caso.status] }]}>
          <Text style={styles.badgeTexto}>{caso.status.toUpperCase()}</Text>
        </View>

        <Text style={styles.titulo}>{caso.titulo}</Text>

        <View style={styles.meta}>
          <FontAwesome name={caso.icone} size={14} color={cores.azul} />
          <Text style={styles.metaTexto}>{caso.categoria}</Text>
        </View>
        {!!caso.data_ocorrido && (
          <View style={styles.meta}>
            <FontAwesome name="calendar" size={14} color={cores.azul} />
            <Text style={styles.metaTexto}>{caso.data_ocorrido}</Text>
          </View>
        )}
        {!!caso.local && (
          <View style={styles.meta}>
            <FontAwesome name="map-marker" size={14} color={cores.azul} />
            <Text style={styles.metaTexto}>{caso.local}</Text>
          </View>
        )}

        <View style={styles.card}>
          <Text style={styles.cardRotulo}>O QUE ACONTECEU</Text>
          <Text style={styles.descricao}>{caso.descricao}</Text>
        </View>

        <TouchableOpacity
          style={[styles.botaoVoz, lendo && { backgroundColor: cores.erro }]}
          onPress={lendo ? parar : ouvir}
        >
          <FontAwesome name={lendo ? 'stop' : 'volume-up'} size={14} color="#fff" style={{ marginRight: 8 }} />
          <Text style={styles.textoBotao}>{lendo ? 'Parar leitura' : 'Ouvir o caso'}</Text>
        </TouchableOpacity>

        <Text style={styles.secao}>ATUALIZAR SITUAÇÃO</Text>
        <SeletorChips
          opcoes={STATUS.map((s) => ({ id: s, label: s, cor: corStatus[s] }))}
          valor={caso.status}
          onChange={mudarStatus}
        />

        <Text style={styles.secao}>DIREITOS RELACIONADOS · {caso.categoria.toUpperCase()}</Text>
        {relacionadas.map((r) => (
          <View key={r.id} style={styles.relacionada}>
            <Text style={styles.relTitulo}>{r.titulo}</Text>
            <Text style={styles.relTexto}>{r.texto}</Text>
            <Text style={styles.relArtigo}>{r.artigo_base}</Text>
          </View>
        ))}

        <View style={styles.acoes}>
          <TouchableOpacity
            style={[styles.acao, { backgroundColor: cores.azul }]}
            onPress={() => navigation.navigate('FormCaso', { id })}
          >
            <FontAwesome name="pencil" size={15} color="#fff" style={{ marginRight: 8 }} />
            <Text style={styles.textoBotao}>Editar</Text>
          </TouchableOpacity>

          {!confirmando && (
            <TouchableOpacity
              style={[styles.acao, { backgroundColor: cores.erro }]}
              onPress={() => setConfirmando(true)}
            >
              <FontAwesome name="trash" size={15} color="#fff" style={{ marginRight: 8 }} />
              <Text style={styles.textoBotao}>Excluir</Text>
            </TouchableOpacity>
          )}
        </View>

        {confirmando && (
          <View style={styles.confirmacao}>
            <Text style={styles.confirmTexto}>Excluir este caso? Essa ação não pode ser desfeita.</Text>
            <View style={styles.acoes}>
              <TouchableOpacity style={[styles.acao, { backgroundColor: '#3a4a5e' }]} onPress={() => setConfirmando(false)}>
                <Text style={styles.textoBotao}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.acao, { backgroundColor: cores.erro }]} onPress={excluir}>
                <Text style={styles.textoBotao}>Sim, excluir</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        <Text style={styles.aviso}>
          Este app tem caráter informativo e não substitui orientação jurídica. Em caso de dúvida, procure a Defensoria Pública.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: cores.fundo, alignItems: 'center', padding: 20 },
  conteudo: { width: '100%', maxWidth: 480 },
  badge: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10, marginBottom: 10 },
  badgeTexto: { color: '#fff', fontSize: 11, fontWeight: 'bold', letterSpacing: 1 },
  titulo: { color: cores.texto, fontSize: 22, fontWeight: 'bold', marginBottom: 10 },
  meta: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  metaTexto: { color: cores.textoSuave, fontSize: 14, marginLeft: 8 },
  card: { backgroundColor: cores.cardEscuro, borderWidth: 1, borderColor: cores.borda, borderRadius: 16, padding: 16, marginTop: 16 },
  cardRotulo: { color: cores.azul, fontSize: 11, fontWeight: 'bold', letterSpacing: 1, marginBottom: 8 },
  descricao: { color: cores.texto, fontSize: 15, lineHeight: 23 },
  botaoVoz: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', backgroundColor: cores.azul, paddingVertical: 9, paddingHorizontal: 18, borderRadius: 20, marginTop: 14 },
  textoBotao: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
  secao: { color: cores.azul, fontSize: 12, fontWeight: 'bold', letterSpacing: 1, marginTop: 26, marginBottom: 10 },
  relacionada: { backgroundColor: cores.card, borderWidth: 1, borderColor: cores.borda, borderRadius: 14, padding: 14, marginBottom: 10 },
  relTitulo: { color: cores.texto, fontWeight: 'bold', fontSize: 15, marginBottom: 4 },
  relTexto: { color: cores.textoSuave, fontSize: 13, lineHeight: 20 },
  relArtigo: { color: cores.azulClaro, fontSize: 12, fontWeight: '600', marginTop: 8 },
  acoes: { flexDirection: 'row', marginTop: 20 },
  acao: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 12, borderRadius: 12, marginHorizontal: 4 },
  confirmacao: { marginTop: 12, backgroundColor: cores.cardEscuro, borderWidth: 1, borderColor: cores.erro, borderRadius: 14, padding: 14 },
  confirmTexto: { color: cores.texto, textAlign: 'center' },
  aviso: { color: '#6b7280', fontSize: 12, textAlign: 'center', marginTop: 28, marginBottom: 20 },
});
