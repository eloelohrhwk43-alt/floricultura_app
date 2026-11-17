import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, TextInput, Alert, ImageBackground } from 'react-native';

// Importa a função de autenticação tratada para o Firestore
import { autenticarUsuarioFirestore as buscarUsuario } from '../firebaseDb';

export default function LoginScreen({ navigation }) {
  // 1. Estados para capturar os dados digitados
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');

  // Configura a cor da barra superior (Header) desta tela
  useEffect(() => {
    navigation.setOptions({
      headerStyle: { backgroundColor: '#243d38' }, // Cor de fundo do topo (verde escuro)
      headerTintColor: '#FFFFFF', // Cor do texto e da seta de voltar (branco)
    });
  }, [navigation]);

  // 2. Função de Login com consulta ao Firestore
  async function handleLogin() {
    // Validação de campos vazios
    if (email.trim() === '' || senha.trim() === '') {
      Alert.alert('Aviso', 'Por favor, informe o e-mail e a senha.');
      return;
    }

    try {
      // Consulta o Firestore na coleção 'usuarios'
      const usuarioEncontrado = await buscarUsuario(email, senha);

      if (usuarioEncontrado) {
        Alert.alert('Sucesso', `Bem-vindo(a), ${usuarioEncontrado.nome}!`);
        
        // Limpa o formulário e navega para a Home enviando o objeto do usuário (com o id do Firestore)
        setEmail('');
        setSenha('');
        navigation.navigate('CatalogoScreen', { usuario: usuarioEncontrado });
      } else {
        Alert.alert('Erro de Autenticação', 'E-mail ou senha incorretos.');
      }
    } catch (error) {
      console.error("Erro no login:", error);
      Alert.alert('Erro', 'Ocorreu um erro ao consultar o banco de dados remoto.');
    }
  }

  return (
    <ImageBackground
      source={require('../assets/fundo.jpg')}
      style={styles.background}
      resizeMode="cover"
    >
      <View style={styles.container}>

        <View style={styles.card}>
          <Text style={styles.label}>E-mail</Text>
          <TextInput
            style={styles.input}
            placeholder="exemplo@email.com"
            placeholderTextColor="#4d4c4c"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
          />

          <Text style={styles.label}>Senha</Text>
          <TextInput
            style={styles.input}
            placeholder="Digite sua senha"
            placeholderTextColor="#4d4c4c"
            secureTextEntry
            value={senha}
            onChangeText={setSenha}
          />
        </View>

        {/* Botão Principal de Login */}
        <TouchableOpacity style={styles.botao} onPress={handleLogin}>
          <Text style={styles.textoBotao}>Entrar</Text>
        </TouchableOpacity>

        {/* Botão Secundário para criar conta */}
        <TouchableOpacity 
          style={styles.botaoCriarConta} 
          onPress={() => navigation.navigate('Cadastro')}
        >
          <Text style={styles.textoCriarConta}>Não tem uma conta? Cadastre-se</Text>
        </TouchableOpacity>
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