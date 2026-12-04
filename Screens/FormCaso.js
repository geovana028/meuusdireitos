import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import Campo from '../components/Campo';
import SeletorChips from '../components/SeletorChips';
import { useAuth } from '../context/AuthContext';
import { cores, STATUS, corStatus } from '../theme';

// 10122026 -> 10/12/2026
const mascaraData = (texto) => {
  const d = texto.replace(/\D/g, '').slice(0, 8);
  if (d.length <= 2) return d;
  if (d.length <= 4) return `${d.slice(0, 2)}/${d.slice(2)}`;
  return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`;
};

const dataValida = (texto) => {
  if (!texto) return true; // data é opcional
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(texto);
  if (!m) return false;
  const dia = Number(m[1]), mes = Number(m[2]), ano = Number(m[3]);
  const dt = new Date(ano, mes - 1, dia);
  return dt.getFullYear() === ano && dt.getMonth() === mes - 1 && dt.getDate() === dia;
};

export default function FormCaso({ route, navigation }) {
  const id = route.params?.id; // se existir, estamos EDITANDO
  const db = useSQLiteContext();
  const { usuario } = useAuth();

  const [categorias, setCategorias] = useState([]);
  const [categoriaId, setCategoriaId] = useState(null);
  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [data, setData] = useState('');
  const [local, setLocal] = useState('');
  const [status, setStatus] = useState('Aberto');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    (async () => {
      setCategorias(await db.getAllAsync('SELECT id, nome FROM categorias ORDER BY nome'));
      if (id) {
        const c = await db.getFirstAsync(
          'SELECT * FROM casos WHERE id = ? AND usuario_id = ?', id, usuario.id
        );
        if (c) {
          setCategoriaId(c.categoria_id);
          setTitulo(c.titulo);
          setDescricao(c.descricao);
          setData(c.data_ocorrido ?? '');
          setLocal(c.local ?? '');
          setStatus(c.status);
        }
      }
      setCarregando(false);
    })();
  }, [db, id, usuario.id]);

  async function salvar() {
    if (!categoriaId) return setErro('Escolha uma categoria.');
    if (!titulo.trim()) return setErro('Dê um título ao caso.');
    if (!descricao.trim()) return setErro('Descreva o que aconteceu.');
    if (!dataValida(data)) return setErro('Data inválida. Use o formato DD/MM/AAAA.');

    setErro('');
    setSalvando(true);
    try {
      if (id) {
        await db.runAsync(
          `UPDATE casos SET categoria_id = ?, titulo = ?, descricao = ?, data_ocorrido = ?, local = ?, status = ?
           WHERE id = ? AND usuario_id = ?`,
          categoriaId, titulo.trim(), descricao.trim(), data, local.trim(), status, id, usuario.id
        );
      } else {
        await db.runAsync(
          `INSERT INTO casos (usuario_id, categoria_id, titulo, descricao, data_ocorrido, local, status)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          usuario.id, categoriaId, titulo.trim(), descricao.trim(), data, local.trim(), status
        );
      }
      navigation.goBack();
    } catch (e) {
      setErro('Não foi possível salvar. Tente novamente.');
      setSalvando(false);
    }
  }

  if (carregando) {
    return (
      <View style={[styles.container, { justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color={cores.azul} />
      </View>
    );
  }

  return (
    <ScrollView style={{ backgroundColor: cores.fundo }} contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <View style={styles.form}>
        <Text style={styles.rotulo}>CATEGORIA</Text>
        <SeletorChips
          opcoes={categorias.map((c) => ({ id: c.id, label: c.nome }))}
          valor={categoriaId}
          onChange={setCategoriaId}
        />

        <View style={{ height: 10 }} />
        <Campo rotulo="TÍTULO" value={titulo} onChangeText={setTitulo}
          autoCapitalize="sentences" placeholder="Ex.: Demissão sem pagamento das verbas" />
        <Campo rotulo="O QUE ACONTECEU" value={descricao} onChangeText={setDescricao}
          autoCapitalize="sentences" multiline numberOfLines={5}
          style={{ minHeight: 110, textAlignVertical: 'top' }}
          placeholder="Descreva a situação com o máximo de detalhes" />
        <Campo rotulo="DATA (OPCIONAL)" value={data} onChangeText={(t) => setData(mascaraData(t))}
          keyboardType="number-pad" placeholder="DD/MM/AAAA" maxLength={10} />
        <Campo rotulo="LOCAL (OPCIONAL)" value={local} onChangeText={setLocal}
          autoCapitalize="sentences" placeholder="Ex.: Bagé, RS" />

        <Text style={styles.rotulo}>SITUAÇÃO DO CASO</Text>
        <SeletorChips
          opcoes={STATUS.map((s) => ({ id: s, label: s, cor: corStatus[s] }))}
          valor={status}
          onChange={setStatus}
        />

        {!!erro && <Text style={styles.erro}>{erro}</Text>}

        <TouchableOpacity style={styles.botao} onPress={salvar} disabled={salvando}>
          {salvando
            ? <ActivityIndicator color="#fff" />
            : <Text style={styles.textoBotao}>{id ? 'Salvar alterações' : 'Registrar caso'}</Text>}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: cores.fundo, alignItems: 'center', padding: 20 },
  form: { width: '100%', maxWidth: 480 },
  rotulo: { color: cores.azul, fontSize: 12, fontWeight: 'bold', letterSpacing: 1, marginBottom: 8 },
  erro: { color: cores.erro, textAlign: 'center', marginVertical: 10 },
  botao: { backgroundColor: cores.azul, paddingVertical: 14, borderRadius: 12, alignItems: 'center', marginTop: 10, marginBottom: 30 },
  textoBotao: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});
