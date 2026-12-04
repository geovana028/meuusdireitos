import React, { Suspense } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { SQLiteProvider } from 'expo-sqlite';

import { DATABASE_NAME, migrateDb } from './database/database';
import { AuthProvider } from './context/AuthContext';
import Navegacao from './navigation';
import { cores } from './theme';

function Carregando() {
  return (
    <View style={{ flex: 1, backgroundColor: cores.fundo, justifyContent: 'center' }}>
      <ActivityIndicator size="large" color={cores.azul} />
    </View>
  );
}

export default function App() {
  return (
    <Suspense fallback={<Carregando />}>
      <SQLiteProvider databaseName={DATABASE_NAME} onInit={migrateDb} useSuspense>
        <AuthProvider>
          <Navegacao />
        </AuthProvider>
      </SQLiteProvider>
    </Suspense>
  );
}
