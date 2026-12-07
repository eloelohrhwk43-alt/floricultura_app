import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  Alert,
  ActivityIndicator,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { cadastrarProdutoFirestore, obterImagemAutomatica } from '../firebaseDb';

// Opções para o seletor de Categoria (seta verde)
const CATEGORIAS = [
  'Flores Corte',
  'Buquês',
  'Orquídeas',
  'Arranjos',
  'Plantas Ornamentais',
];

export default function CadastrarProdutoScreen({ navigation, route }) {

const isAdmin =
    (route.params?.tipoUsuario || route.params?.usuario?.tipo) === 'admin';


  useEffect(() => {
    if (!isAdmin) {
      Alert.alert('Acesso Restrito', 'Apenas administradores podem cadastrar produtos.');
      navigation.goBack();
    }
  }, [isAdmin, navigation]);


  const userId = route.params?.userId || route.params?.usuario?.id;
  const [nome, setNome] = useState('');
  const [descricao, setDescricao] = useState('');
  const [categoria, setCategoria] = useState('Flores Corte');
  const [precoVenda, setPrecoVenda] = useState('');
  const [custo, setCusto] = useState('');
  const [estoqueAtual, setEstoqueAtual] = useState('');

  const [modalCategoriaVisivel, setModalCategoriaVisivel] = useState(false);
  const [salvando, setSalvando] = useState(false);

  function handleSelecionarImagem() {
    Alert.alert(
      'Imagem Automática',
      'A imagem é selecionada automaticamente com base no nome ou categoria do produto.'
    );
  }

  async function handleCadastrarProduto() {
    if (!nome.trim() || !precoVenda.trim()) {
      Alert.alert('Aviso', 'Preencha pelo menos o Nome do Produto e o Preço de Venda.');
      return;
    }

    setSalvando(true);
    try {
      const novoProduto = {
        nome: nome.trim(),
        descricao: descricao.trim(),
        categoria,
        precoVenda: parseFloat(precoVenda.replace(',', '.')) || 0,
        custo: custo ? parseFloat(custo.replace(',', '.')) || 0 : null,
        estoqueAtual: parseInt(estoqueAtual, 10) || 0,
        usuarioId: userId,
        criadoEm: new Date().toISOString(),
      };

      await cadastrarProdutoFirestore(novoProduto);
      Alert.alert('Sucesso', 'Produto cadastrado com sucesso!');

      // Limpa os campos após cadastrar
      setNome('');
      setDescricao('');
      setCategoria('Flores Corte');
      setPrecoVenda('');
      setCusto('');
      setEstoqueAtual('');
    } catch (error) {
      console.error('Erro ao cadastrar produto:', error);
      Alert.alert('Erro', 'Não foi possível cadastrar o produto.');
    } finally {
      setSalvando(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Cabeçalho com botão Voltar e Logo centralizada */}
        <View style={styles.topBar}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <Ionicons name="arrow-back" size={26} color="#2D4C39" />
          </TouchableOpacity>

          <Image
            source={require('../assets/logosimbolo.png')}
            style={styles.logo}
            resizeMode="contain"
          />

          <View style={styles.placeholderRight} />
        </View>

        {/* Título Principal */}
        <Text style={styles.titulo}>Cadastrar Novo Produto</Text>

        {/* Seletor Circular de Imagem com prévia automática pelo nome */}
        <TouchableOpacity
          style={styles.imageCircle}
          onPress={handleSelecionarImagem}
          activeOpacity={0.8}
        >
          {nome.trim().length > 2 ? (
            <Image
              source={{ uri: obterImagemAutomatica(nome, categoria) }}
              style={styles.previewImage}
              resizeMode="cover"
            />
          ) : (
            <>
              <View style={styles.plusBadge}>
                <Ionicons name="add" size={28} color="#FFFFFF" />
              </View>
              <Text style={styles.imageCircleText}>
                Clique para selecionar{'\n'}Imagem do Produto
              </Text>
            </>
          )}
        </TouchableOpacity>

        {/* --- CARD 1: INFORMAÇÕES BÁSICAS --- */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Informações Básicas</Text>

          <Text style={styles.label}>Nome do Produto</Text>
          <TextInput
            style={styles.input}
            placeholder="Buquê de Verão"
            placeholderTextColor="#8C8980"
            value={nome}
            onChangeText={setNome}
            editable={!salvando}
          />

          <View style={styles.row}>
            <View style={styles.colHalf}>
              <Text style={styles.label}>Descrição</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder={'Composição\ndetalhada...'}
                placeholderTextColor="#8C8980"
                multiline
                value={descricao}
                onChangeText={setDescricao}
                editable={!salvando}
              />
            </View>

            <View style={styles.colHalf}>
              <Text style={styles.label}>Categoria</Text>
              <TouchableOpacity
                style={styles.selectBox}
                onPress={() => setModalCategoriaVisivel(true)}
                disabled={salvando}
              >
                <Text style={styles.selectText} numberOfLines={1}>
                  {categoria}
                </Text>
                <Ionicons name="chevron-down" size={18} color="#2D4C39" />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* --- CARD 2: PREÇO E ESTOQUE --- */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Preço e Estoque</Text>

          <View style={styles.row}>
            <View style={styles.colHalf}>
              <Text style={styles.label}>Preço de Venda</Text>
              <View style={styles.currencyRow}>
                <View style={styles.currencyBadge}>
                  <Text style={styles.currencyText}>R$</Text>
                </View>
                <TextInput
                  style={[styles.input, styles.currencyInput]}
                  placeholder="145,00"
                  placeholderTextColor="#8C8980"
                  keyboardType="decimal-pad"
                  value={precoVenda}
                  onChangeText={setPrecoVenda}
                  editable={!salvando}
                />
              </View>
            </View>

            <View style={styles.colHalf}>
              <Text style={styles.label}>Custo</Text>
              <TextInput
                style={styles.input}
                placeholder="Custo (opcional)"
                placeholderTextColor="#8C8980"
                keyboardType="decimal-pad"
                value={custo}
                onChangeText={setCusto}
                editable={!salvando}
              />
            </View>
          </View>

          <Text style={styles.label}>Estoque Atual</Text>
          <TextInput
            style={styles.input}
            placeholder="Ex: 20"
            placeholderTextColor="#8C8980"
            keyboardType="number-pad"
            value={estoqueAtual}
            onChangeText={setEstoqueAtual}
            editable={!salvando}
          />
        </View>

        {/* Botão Principal */}
        <TouchableOpacity
          style={[styles.submitButton, salvando && styles.buttonDisabled]}
          onPress={handleCadastrarProduto}
          disabled={salvando}
          activeOpacity={0.85}
        >
          {salvando ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.submitButtonText}>Cadastrar Produto</Text>
          )}
        </TouchableOpacity>
      </ScrollView>

      {/* Modal para seleção da Categoria */}
      <Modal
        visible={modalCategoriaVisivel}
        transparent
        animationType="fade"
        onRequestClose={() => setModalCategoriaVisivel(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setModalCategoriaVisivel(false)}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Selecione a Categoria</Text>
            {CATEGORIAS.map((item) => (
              <TouchableOpacity
                key={item}
                style={styles.modalOption}
                onPress={() => {
                  setCategoria(item);
                  setModalCategoriaVisivel(false);
                }}
              >
                <Text
                  style={[
                    styles.modalOptionText,
                    categoria === item && styles.modalOptionSelected,
                  ]}
                >
                  {item}
                </Text>
                {categoria === item && (
                  <Ionicons name="checkmark" size={20} color="#2D4C39" />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6F4EE',
  },
  scrollContent: {
    paddingHorizontal: 18,
    paddingBottom: 32,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
  },
  logo: {
    width: 170,
    height: 65,
  },
  placeholderRight: {
    width: 40,
  },
  titulo: {
    fontSize: 25,
    fontWeight: '700',
    color: '#2D4C39',
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 14,
  },
  imageCircle: {
    width: 146,
    height: 146,
    borderRadius: 73,
    backgroundColor: '#EAE4DA',
    borderWidth: 1,
    borderColor: '#D5CEC2',
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
    overflow: 'hidden',
  },
  plusBadge: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#2D4C39',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  imageCircleText: {
    fontSize: 12,
    color: '#2C2C2C',
    textAlign: 'center',
    lineHeight: 16,
  },
  card: {
    backgroundColor: '#F8F6F0',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#DED9CE',
    padding: 16,
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1C1C1C',
    marginBottom: 10,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#222222',
    marginBottom: 5,
  },
  input: {
    backgroundColor: '#FAF9F5',
    borderWidth: 1,
    borderColor: '#CFC9BD',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 42,
    fontSize: 14,
    color: '#1C1C1C',
    marginBottom: 10,
  },
  textArea: {
    height: 58,
    textAlignVertical: 'top',
    paddingTop: 8,
    marginBottom: 0,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  colHalf: {
    flex: 1,
  },
  selectBox: {
    backgroundColor: '#FAF9F5',
    borderWidth: 1,
    borderColor: '#CFC9BD',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 42,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectText: {
    fontSize: 14,
    color: '#1C1C1C',
    flex: 1,
  },
  currencyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  currencyBadge: {
    backgroundColor: '#E5DFD5',
    height: 42,
    paddingHorizontal: 10,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 6,
  },
  currencyText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1C1C1C',
  },
  currencyInput: {
    flex: 1,
    marginBottom: 0,
  },
  submitButton: {
    backgroundColor: '#2D4C39',
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  modalContent: {
    backgroundColor: '#FAF9F5',
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: '#DED9CE',
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#2D4C39',
    marginBottom: 12,
  },
  modalOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#ECE8DF',
  },
  modalOptionText: {
    fontSize: 15,
    color: '#2C2C2C',
  },
  modalOptionSelected: {
    fontWeight: '700',
    color: '#2D4C39',
  },
  previewImage: {
    width: 146,
    height: 146,
    borderRadius: 73,
  },
});