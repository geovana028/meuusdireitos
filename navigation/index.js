import React from 'react';
import { View, Text } from 'react-native';
import { NavigationContainer, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import {
  createDrawerNavigator,
  DrawerContentScrollView,
  DrawerItemList,
  DrawerItem,
} from '@react-navigation/drawer';
import { Ionicons } from '@expo/vector-icons';

import { useAuth } from '../context/AuthContext';
import { cores } from '../theme';

import Login from '../Screens/Login';
import Cadastro from '../Screens/Cadastro';
import Inicio from '../Screens/Inicio';
import MeusCasos from '../Screens/MeusCasos';
import Curiosidades from '../Screens/Curiosidades';
import Perfil from '../Screens/Perfil';
import Sobre from '../Screens/Sobre';
import DetalheCaso from '../Screens/DetalheCaso';
import FormCaso from '../Screens/FormCaso';

const Stack = createNativeStackNavigator();
const Drawer = createDrawerNavigator();
const Tab = createBottomTabNavigator();

const temaApp = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: cores.fundo,
    card: cores.fundo,
    primary: cores.azulClaro,
    text: cores.texto,
    border: cores.borda,
  },
};

const ICONES = {
  Inicio: 'home-outline',
  MeusCasos: 'folder-open-outline',
  Curiosidades: 'bulb-outline',
  Perfil: 'person-outline',
};

// Bottom Tabs
function Tabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false, // o header (com o botão do menu) é o do Drawer
        tabBarStyle: { backgroundColor: cores.fundo, borderTopColor: cores.borda },
        tabBarActiveTintColor: cores.azulClaro,
        tabBarInactiveTintColor: '#8a8f98',
        tabBarIcon: ({ color, size }) => (
          <Ionicons name={ICONES[route.name]} size={size} color={color} />
        ),
      })}
    >
      <Tab.Screen name="Inicio" component={Inicio} options={{ title: 'Início' }} />
      <Tab.Screen name="MeusCasos" component={MeusCasos} options={{ title: 'Meus Casos' }} />
      <Tab.Screen name="Curiosidades" component={Curiosidades} />
      <Tab.Screen name="Perfil" component={Perfil} />
    </Tab.Navigator>
  );
}

// Conteúdo do menu lateral com nome do usuário e botão Sair
function ConteudoDrawer(props) {
  const { usuario, sair } = useAuth();
  return (
    <DrawerContentScrollView {...props}>
      <View style={{ padding: 16, marginBottom: 8 }}>
        <Text style={{ color: cores.texto, fontSize: 18, fontWeight: 'bold' }}>{usuario.nome}</Text>
        <Text style={{ color: cores.textoSuave, fontSize: 13 }}>{usuario.email}</Text>
      </View>
      <DrawerItemList {...props} />
      <DrawerItem
        label="Sair"
        labelStyle={{ color: cores.erro }}
        icon={({ size }) => <Ionicons name="log-out-outline" size={size} color={cores.erro} />}
        onPress={sair}
      />
    </DrawerContentScrollView>
  );
}

// Drawer
function AppDrawer() {
  return (
    <Drawer.Navigator
      drawerContent={(props) => <ConteudoDrawer {...props} />}
      screenOptions={{
        headerStyle: { backgroundColor: cores.fundo, elevation: 0, shadowOpacity: 0 },
        headerTintColor: cores.texto,
        drawerStyle: { backgroundColor: cores.fundo },
        drawerActiveBackgroundColor: cores.card,
        drawerActiveTintColor: cores.azulClaro,
        drawerInactiveTintColor: cores.texto,
      }}
    >
      <Drawer.Screen name="Principal" component={Tabs} options={{ title: 'Meus Direitos', drawerLabel: 'Início' }} />
      <Drawer.Screen name="Sobre" component={Sobre} options={{ title: 'Sobre o App' }} />
    </Drawer.Navigator>
  );
}

// Stack raiz: telas de login/cadastro OU o app (Drawer + Tabs)
export default function Navegacao() {
  const { usuario } = useAuth();

  return (
    <NavigationContainer theme={temaApp}>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: cores.fundo },
          headerTintColor: cores.texto,
        }}
      >
        {usuario ? (
          <>
            <Stack.Screen name="App" component={AppDrawer} options={{ headerShown: false }} />
            <Stack.Screen name="DetalheCaso" component={DetalheCaso} options={{ title: 'Detalhe do caso' }} />
            <Stack.Screen
              name="FormCaso"
              component={FormCaso}
              options={({ route }) => ({ title: route.params?.id ? 'Editar caso' : 'Novo caso' })}
            />
          </>
        ) : (
          <>
            <Stack.Screen name="Login" component={Login} options={{ headerShown: false }} />
            <Stack.Screen name="Cadastro" component={Cadastro} options={{ title: 'Criar conta' }} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
