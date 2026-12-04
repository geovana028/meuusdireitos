import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, ScrollView } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import Campo from '../components/Campo';
import { useAuth } from '../context/AuthContext';
import { cores } from '../theme';

export default function Login({ navigation }) {
  const { entrar } = useAuth();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);

  async function handleEntrar() {
    if (!email.trim() || !senha) {
      setErro('Preencha e-mail e senha.');
      return;
    }
    setErro('');
    setCarregando(true);
    try {
      await entrar(email, senha);
    } catch (e) {
      setErro(e.message);
    } finally {
      setCarregando(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <FontAwesome name="balance-scale" size={70} color={cores.azul} style={{ marginBottom: 16 }} />
      <Text style={styles.titulo}>Meus Direitos na Prática</Text>
      <Text style={styles.subtitulo}>Consulte, registre e acompanhe os seus casos.</Text>

      <View style={styles.form}>
        <Campo rotulo="E-MAIL" value={email} onChangeText={setEmail}
          keyboardType="email-address" placeholder="voce@email.com" />
        <Campo rotulo="SENHA" value={senha} onChangeText={setSenha}
          secureTextEntry placeholder="Sua senha" />

        {!!erro && <Text style={styles.erro}>{erro}</Text>}

        <TouchableOpacity style={styles.botao} onPress={handleEntrar} disabled={carregando}>
          {carregando
            ? <ActivityIndicator color="#fff" />
            : <Text style={styles.textoBotao}>Entrar</Text>}
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate('Cadastro')}>
          <Text style={styles.link}>Não tem conta? <Text style={styles.linkForte}>Cadastre-se</Text></Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: cores.fundo, padding: 25 },
  titulo: { fontSize: 24, fontWeight: 'bold', color: cores.texto, textAlign: 'center', marginBottom: 6 },
  subtitulo: { fontSize: 14, color: cores.textoSuave, textAlign: 'center', marginBottom: 30 },
  form: { width: '100%', maxWidth: 380, alignItems: 'center' },
  erro: { color: cores.erro, marginBottom: 12, textAlign: 'center' },
  botao: { backgroundColor: cores.azul, width: '100%', paddingVertical: 14, borderRadius: 12, alignItems: 'center', marginTop: 4, marginBottom: 18 },
  textoBotao: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  link: { color: cores.textoSuave, fontSize: 14 },
  linkForte: { color: cores.azulClaro, fontWeight: 'bold' },
});
