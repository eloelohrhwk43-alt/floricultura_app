import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, TextInput, Alert, ImageBackground } from 'react-native';

// Importa a função de autenticação tratada para o Firestore
import { autenticarUsuarioFirestore as buscarUsuario } from '../firebaseDb';

export default function CatalogoScreen({ navigation }) {
  // 1. Estados para capturar os dados digitados
 

  // Configura a cor da barra superior (Header) desta tela
  useEffect(() => {
    navigation.setOptions({
      headerStyle: { backgroundColor: '#243d38' }, // Cor de fundo do topo (verde escuro)
      headerTintColor: '#FFFFFF', // Cor do texto e da seta de voltar (branco)
    });
  }, [navigation]);

  

  return (
    <ImageBackground
      source={require('../assets/fundo.jpg')}
      style={styles.background}
      resizeMode="cover"
    >
      <View style={styles.container}>

        <View style={styles.card}>
          <Text style={styles.label}>Busca</Text>
          <TextInput
            style={styles.input}
            placeholder="Buscar buques ou plantas"
            placeholderTextColor="#4d4c4c"
            
            autoCapitalize="none"
            // value={busca}
            // onChangeText={setBusca}
          />

          
        </View>

        

       
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  container: {
    flex: 1,
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  card: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#243d38',
    marginBottom: 6,
  },
  input: {
    height: 48,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 6,
    paddingHorizontal: 12,
    fontSize: 14,
    color: '#0F172A',
    marginBottom: 12,
  },
  botao: {
    height: 48,
    backgroundColor: '#243d38',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  textoBotao: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  botaoCriarConta: {
    alignItems: 'center',
    padding: 8,
  },
  textoCriarConta: {
    color: '#243d38',
    fontSize: 14,
    fontWeight: '600',
  },
});