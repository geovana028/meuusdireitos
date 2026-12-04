import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, ScrollView } from 'react-native';
import Campo from '../components/Campo';
import { useAuth } from '../context/AuthContext';
import { cores } from '../theme';

export default function Cadastro() {
  const { cadastrar, entrar } = useAuth();
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmar, setConfirmar] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);

  async function handleCadastrar() {
    if (!nome.trim() || !email.trim() || !senha) return setErro('Preencha todos os campos.');
    if (!email.includes('@')) return setErro('Digite um e-mail válido.');
    if (senha.length < 6) return setErro('A senha deve ter pelo menos 6 caracteres.');
    if (senha !== confirmar) return setErro('As senhas não conferem.');

    setErro('');
    setCarregando(true);
    try {
      await cadastrar(nome, email, senha);
      await entrar(email, senha); // já entra direto após criar a conta
    } catch (e) {
      setErro(e.message);
    } finally {
      setCarregando(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <View style={styles.form}>
        <Campo rotulo="NOME" value={nome} onChangeText={setNome}
          autoCapitalize="words" placeholder="Seu nome" />
        <Campo rotulo="E-MAIL" value={email} onChangeText={setEmail}
          keyboardType="email-address" placeholder="voce@email.com" />
        <Campo rotulo="SENHA" value={senha} onChangeText={setSenha}
          secureTextEntry placeholder="Mínimo 6 caracteres" />
        <Campo rotulo="CONFIRMAR SENHA" value={confirmar} onChangeText={setConfirmar}
          secureTextEntry placeholder="Repita a senha" />

        {!!erro && <Text style={styles.erro}>{erro}</Text>}

        <TouchableOpacity style={styles.botao} onPress={handleCadastrar} disabled={carregando}>
          {carregando
            ? <ActivityIndicator color="#fff" />
            : <Text style={styles.textoBotao}>Criar conta</Text>}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: cores.fundo, padding: 25 },
  form: { width: '100%', maxWidth: 380, alignItems: 'center' },
  erro: { color: cores.erro, marginBottom: 12, textAlign: 'center' },
  botao: { backgroundColor: cores.azul, width: '100%', paddingVertical: 14, borderRadius: 12, alignItems: 'center', marginTop: 4 },
  textoBotao: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});
