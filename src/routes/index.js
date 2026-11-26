import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import LoginScreen from '../LoginScreen';
import HomeScreen from '../HomeScreen';
import UserScreen from '../UserScreen';
import CadastrarPedidoScreen from '../CadastrarPedidos';
import CadastroScreen from '../CadastroScreen';
import SplashScreen from '../SplashScreen'; 
import CatalogoScreen from '../CatalogoScreen';
import CadastrarProdutoScreen from '../CadastrarProdutoScreen';
import CarrinhoScreen from '../CarrinhoScreen';

const Stack = createNativeStackNavigator();

export default function Routes() {
  return (
    <Stack.Navigator
      initialRouteName="SplashScreen"
      screenOptions={{
        headerStyle: {
          backgroundColor: '#0284C7', 
        },
        headerTintColor: '#FFFFFF',
        headerTitleStyle: {
          fontWeight: 'bold',
          fontSize: 18,
        },
        headerTitleAlign: 'center',
      }}
    >
      <Stack.Screen
        name="SplashScreen"
        component={SplashScreen}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="CadastroScreen"
        component={CadastroScreen}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="CadastrarProdutoScreen"
        component={CadastrarProdutoScreen}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="Carrinho"
        component={CarrinhoScreen}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="Login"
        component={LoginScreen}
        options={{
          headerTitle: () => (
            <View style={styles.headerTituloContainer}>
              <Ionicons name="lock-closed-outline" size={20} color="#FFFFFF" />
              <Text style={styles.headerTexto}>Área de Login</Text>
            </View>
          ),
        }}
      />

      {/* Tela Home com envio do userId para a UserScreen e CadastrarPedidoScreen */}
      <Stack.Screen
        name="CatalogoScreen"
        component={CatalogoScreen}
        options={({ navigation, route }) => {
          return {
            title: 'Painel Principal',
            headerRight: () => {
              const userId = route.params?.usuario?.id ?? route.params?.userId;

              return (
                <View style={styles.headerAcoes}>
                  <TouchableOpacity 
                    onPress={() => navigation.navigate('UserScreen', { userId })}
                    style={styles.iconBotao}
                  >
                    <Image
                      source={require('../../assets/user.png')}
                      style={styles.iconeAsset}
                    />
                  </TouchableOpacity>

                  <TouchableOpacity 
                    onPress={() => navigation.navigate('Carrinho', { userId })}
                    style={styles.iconBotao}
                  >
                    <Image
                      source={require('../../assets/carrinho.png')}
                      style={styles.iconeAsset}
                    />
                  </TouchableOpacity>
                </View>
              );
            },
          };
        }}
      />

      {/* Tela de Perfil */}
      <Stack.Screen
        name="UserScreen"
        component={UserScreen}
        options={{ title: 'Meu Perfil' }}
      />

      {/* Tela de Cadastro de pedidos */}
      <Stack.Screen
        name="CadastrarPedidoScreen"
        component={CadastrarPedidoScreen}
        options={{ title: 'Cadastrar Pedido' }}
      />
    </Stack.Navigator>
  );
}

const styles = StyleSheet.create({
  headerTituloContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerTexto: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  headerAcoes: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBotao: {
    padding: 6,
    marginLeft: 8,
  },
  iconeAsset: {
    width: 22,
    height: 22,
    resizeMode: 'contain',
    tintColor: '#FFFFFF',
  },
});