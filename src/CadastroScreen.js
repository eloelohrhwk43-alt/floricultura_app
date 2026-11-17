import React, { useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TextInput, 
  TouchableOpacity, 
  Alert, 
  ScrollView,
  ActivityIndicator,
  ImageBackground
} from 'react-native';

import { cadastrarUsuarioFirestore as cadastrarUsuario } from '../firebaseDb';

export default function CadastroScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [nome, setNome] = useState('');
  const [salvando, setSalvando] = useState(false);

  async function handleCadastro() {
    if (!email.trim() || !senha.trim() || !nome.trim() || !confirmarSenha.trim()) {
      Alert.alert('Aviso', 'Por favor, preencha todos os campos.');
      return;
    }

    if (senha !== confirmarSenha) {
      Alert.alert('Erro', 'As senhas digitadas não coincidem.');
      return;
    }

    setSalvando(true); // Ativa spinner

    try {
      await cadastrarUsuario(nome, email, senha);

      Alert.alert('Sucesso', 'Conta cadastrada no Firestore com sucesso!', [
        { text: 'Ir para Login', onPress: () => navigation.navigate('Login') }
      ]);
    } catch (error) {
      if (error.message === 'EMAIL_EXISTS') {
        Alert.alert('Erro', 'Este e-mail já está cadastrado.');
      } else {
        console.error(error);
        Alert.alert('Erro', 'Não foi possível salvar o usuário no banco de dados.');
      }
    } finally {
      setSalvando(false); // Desativa o spinner ao concluir (com sucesso ou erro)
    }
  }

  return (
    <ImageBackground
      source={require('../assets/fundo.jpg')}
      style={styles.background}
      resizeMode="cover"
    >
      <ScrollView contentContainerStyle={styles.scrollContainer}>

      <View>
        <Text style={styles.label}>Nome</Text>
        <TextInput
          style={styles.input}
          placeholder="Digite seu nome"
          placeholderTextColor="#4d4c4c"
          value={nome}
          onChangeText={setNome}
          editable={!salvando}
        />

        <Text style={styles.label}>E-mail</Text>
        <TextInput
          style={styles.input}
          placeholder="Digite seu ...@email.com"
          placeholderTextColor="#4d4c4c"
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
          editable={!salvando}
        />

        <Text style={styles.label}>Senha</Text>
        <TextInput
          style={styles.input}
          placeholder="Crie uma senha"
          placeholderTextColor="#4d4c4c"
          secureTextEntry
          value={senha}
          onChangeText={setSenha}
          editable={!salvando}
        />

        <Text style={styles.label}>Confirmar Senha</Text>
        <TextInput
          style={styles.input}
          placeholder="Digite a senha novamente"
          placeholderTextColor="#4d4c4c"
          secureTextEntry
          value={confirmarSenha}
          onChangeText={setConfirmarSenha}
          editable={!salvando}
        />
      </View>

      {/* Botão com indicador de carregamento */}
      <TouchableOpacity 
        style={[styles.botao, salvando && styles.botaoDesabilitado]} 
        onPress={handleCadastro}
        disabled={salvando}
      >
        {salvando ? (
          <ActivityIndicator color="#d39bc2" size="small" />
        ) : (
          <Text style={styles.textoBotao}>CADASTRAR</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity 
        style={styles.botaoVoltar} 
        onPress={() => navigation.navigate('Login')}
        disabled={salvando}
      >
        <Text style={styles.textoBotaoVoltar}>Já tem uma conta? Entrar</Text>
      </TouchableOpacity>

      </ScrollView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
   
    paddingHorizontal: 16,
    paddingVertical: 247,
    justifyContent: 'center',
  },
  titulo: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#f50b0b',
    textAlign: 'center',
    marginTop: 119,
    marginBottom: 15,
  },
  subtitulo: {
    fontSize: 14,
    color: '#ff0000',
    textAlign: 'center',
    marginBottom: -10,
    marginTop: -10,
  },
  card: {
    backgroundColor: '#eb2a2a',
    padding: 20,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ff0000',
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#243d38',
    marginBottom: 6,
  },
  input: {
    height: 48,
    backgroundColor: '#e0dfdd',
    borderWidth: 1,
    borderColor: '#aaabad',
    borderRadius: 6,
    paddingHorizontal: 12,
    fontSize: 14,
    color: '#01040c',
    marginBottom: 16,
  },
  botao: {
    height: 48,
    backgroundColor: '#243d38',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  botaoDesabilitado: {
    opacity: 0.7,
  },
  textoBotao: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  botaoVoltar: {
    alignItems: 'center',
    padding: 12,
    marginBottom: 16,
  },
  textoBotaoVoltar: {
    color: '#243d38',
    fontSize: 14,
    fontWeight: '600',
  },
  background: {
    flex: 1,
    width: '100%',
    height: '100%',
    // Alinha todos os elementos de dentro do background no centro exato da tela
    justifyContent: 'center',
    alignItems: 'center',
  },
});