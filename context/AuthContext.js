import React, { createContext, useContext, useState } from 'react';
import { useSQLiteContext } from 'expo-sqlite';
import * as Crypto from 'expo-crypto';

const AuthContext = createContext(null);

// Nunca guardamos a senha pura no banco, apenas o hash SHA-256
const hashSenha = (senha) =>
  Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, senha);

export function AuthProvider({ children }) {
  const db = useSQLiteContext();
  const [usuario, setUsuario] = useState(null);

  async function cadastrar(nome, email, senha) {
    const emailLimpo = email.trim().toLowerCase();
    const existente = await db.getFirstAsync(
      'SELECT id FROM usuarios WHERE email = ?', emailLimpo
    );
    if (existente) throw new Error('Este e-mail já está cadastrado.');

    const hash = await hashSenha(senha);
    await db.runAsync(
      'INSERT INTO usuarios (nome, email, senha) VALUES (?, ?, ?)',
      nome.trim(), emailLimpo, hash
    );
  }

  async function entrar(email, senha) {
    const hash = await hashSenha(senha);
    const user = await db.getFirstAsync(
      'SELECT id, nome, email FROM usuarios WHERE email = ? AND senha = ?',
      email.trim().toLowerCase(), hash
    );
    if (!user) throw new Error('E-mail ou senha incorretos.');
    setUsuario(user);
  }

  const sair = () => setUsuario(null);

  return (
    <AuthContext.Provider value={{ usuario, cadastrar, entrar, sair }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
