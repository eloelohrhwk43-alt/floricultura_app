import React, { useState, useCallback } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Image,
  FlatList,
  ScrollView,
  Alert,
  ActivityIndicator,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import AntDesign from '@expo/vector-icons/AntDesign';

import {
  adicionarItemCarrinhoFirestore as cadastrarPedido,
  buscarTodosProdutosFirestore,
  obterImagemAutomatica,
} from '../firebaseDb';


// Imagem padrão caso o produto cadastrado no Firestore ainda não possua URL de foto
const IMAGEM_PADRAO = {
  uri: 'https://images.unsplash.com/photo-1508610048659-a06b669e3321?w=500&q=80',
};

export default function CatalogoScreen({ navigation, route }) {
  const usuario = route.params?.usuario;
  const userId = route.params?.userId || usuario?.id;
  const isAdmin = (route.params?.tipoUsuario || usuario?.tipo) === 'admin';
  const [produtos, setProdutos] = useState([]);
  const [carregandoLista, setCarregandoLista] = useState(true);
  const [adicionandoId, setAdicionandoId] = useState(null);
  const [categoriaFiltro, setCategoriaFiltro] = useState('Todas');
  const [buscaNome, setBuscaNome] = useState('');

  const CATEGORIAS_FILTRO = [
    'Todas',
    'Flores Corte',
    'Buquês',
    'Orquídeas',
    'Arranjos',
  'Plantas Ornamentais',
];
  const [categoriaSelecionada, setCategoriaSelecionada] = useState('Todas');

  // Filtra os produtos conforme o Chip selecionado
  const produtosFiltrados =
    categoriaSelecionada === 'Todas'
      ? produtos
      : produtos.filter((item) => item.categoria === categoriaSelecionada);
      

  // Recarrega os produtos do Firestore sempre que a tela entrar em foco
  useFocusEffect(
    useCallback(() => {
      let ativo = true;

      async function carregarProdutos() {
        setCarregandoLista(true);
        try {
          const listaDoBanco = await buscarTodosProdutosFirestore();
          if (ativo) {
            setProdutos(listaDoBanco);
          }
        } catch (error) {
          console.error('Erro ao buscar produtos no Firestore:', error);
          Alert.alert('Erro', 'Não foi possível carregar os produtos.');
        } finally {
          if (ativo) {
            setCarregandoLista(false);
          }
        }
      }

      carregarProdutos();

      return () => {
        ativo = false;
      };
    }, [])
  );

  async function handleAdicionarFlor(produto) {
    if (!userId) {
      Alert.alert('Aviso', 'Usuário não identificado para registrar o pedido.');
      return;
    }

    setAdicionandoId(produto.id);

    try {
      const precoFinal = Number(produto.precoVenda ?? produto.preco ?? 0);
      await cadastrarPedido(produto.nome, precoFinal, userId);
      Alert.alert('Adicionado!', `"${produto.nome}" foi adicionado ao carrinho.`);
    } catch (error) {
      console.error('Erro ao adicionar flor ao pedido:', error);
      Alert.alert('Erro', 'Não foi possível adicionar o item.');
    } finally {
      setAdicionandoId(null);
    }
  }

  function renderItem({ item }) {
    const carregandoEsteItem = adicionandoId === item.id;
    const precoExibicao = Number(item.precoVenda ?? item.preco ?? 0);
    const urlFinal = item.imagemUrl || obterImagemAutomatica(item.nome, item.categoria);
    const fonteImagem = { uri: urlFinal };  

    return (
      <View style={styles.card}>
        <View style={styles.imageWrapper}>
          <Image source={fonteImagem} style={styles.imagemFlor} resizeMode="cover" />
        </View>

        <Text style={styles.nomeFlor} numberOfLines={1}>
          {item.nome}
        </Text>

        <View style={styles.footerCard}>
          <Text style={styles.precoFlor}>
            R$ {precoExibicao.toFixed(2).replace('.', ',')}
          </Text>

          <TouchableOpacity
            style={[styles.botaoAdicionar, carregandoEsteItem && styles.botaoDesabilitado]}
            onPress={() => handleAdicionarFlor(item)}
            disabled={adicionandoId !== null}
            activeOpacity={0.8}
          >
            {carregandoEsteItem ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <>
                <Ionicons name="cart-outline" size={14} color="#FFFFFF" />
                <Text style={styles.textoBotaoAdicionar}>Adicionar</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Cabeçalho simples com botão voltar */}
     {/* Cabeçalho com botão voltar à esquerda e botão '+' à direita */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.botaoVoltar}>
          <Ionicons name="arrow-back" size={22} color="#1C1C1C" />
        </TouchableOpacity>

        <Text style={styles.titulo}>Catálogo de Flores</Text>

        <View style={styles.acoesHeader}>
          <TouchableOpacity
            style={styles.botaoNovoProduto}
            onPress={() => navigation.navigate('Carrinho', { userId })}
            activeOpacity={0.8}
          >
            <Ionicons name="cart-outline" size={20} color="#FFFFFF" />
          </TouchableOpacity>

<TouchableOpacity
            style={styles.botaoNovoProduto}
            onPress={() => navigation.navigate('UserScreen', { userId })}
            activeOpacity={0.8}
          >
            <AntDesign name="user" size={20} color="#FFFFFF" />
          </TouchableOpacity>

          {isAdmin && (
  <TouchableOpacity
    style={styles.botaoNovoProduto}
    onPress={() =>
      navigation.navigate('ManagerScreen', {
        userId,
        usuario,
        tipoUsuario: route.params?.tipoUsuario || usuario?.tipo,
      })
    }
    activeOpacity={0.8}
  >
    <Ionicons name="settings-outline" size={20} color="#FFFFFF" />
  </TouchableOpacity>
)}
        </View>
      </View>
            {/* Barra horizontal de Chips de Categoria */}
      <View style={styles.chipsWrapper}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsContainer}
        >
          {CATEGORIAS_FILTRO.map((cat) => {
            const ativo = categoriaSelecionada === cat;
            return (
              <TouchableOpacity
                key={cat}
                style={[styles.chip, ativo && styles.chipAtivo]}
                onPress={() => setCategoriaSelecionada(cat)}
                activeOpacity={0.8}
              >
                <Text style={[styles.chipTexto, ativo && styles.chipTextoAtivo]}>
                  {cat}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

{/* Barra de Pesquisa por Nome do Produto */}
      <View style={styles.searchContainer}>
        <Ionicons name="search-outline" size={20} color="#6B6860" />
        <TextInput
          style={styles.searchInput}
          placeholder="Pesquisar produto por nome..."
          placeholderTextColor="#8C8980"
          value={buscaNome}
          onChangeText={setBuscaNome}
        />
        {buscaNome.length > 0 && (
          <TouchableOpacity onPress={() => setBuscaNome('')}>
            <Ionicons name="close-circle" size={20} color="#8C8980" />
          </TouchableOpacity>
        )}
      </View>

      {carregandoLista ? (
        <View style={styles.centroContainer}>
          <ActivityIndicator size="large" color="#31473A" />
          <Text style={styles.textoStatus}>Carregando catálogo...</Text>
        </View>
      ) : (
        <FlatList
          data={produtosFiltrados}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.centroContainer}>
              <Text style={styles.textoStatus}>Nenhum produto cadastrado ainda.</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
  
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F5F0',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  acoesHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  botaoVoltar: {
    padding: 4,
  },
  titulo: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1C1C1C',
  },
  centroContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 60,
    gap: 10,
  },
  textoStatus: {
    fontSize: 14,
    color: '#64748B',
  },
  listContent: {
    paddingHorizontal: 14,
    paddingBottom: 24,
  },
  row: {
    justifyContent: 'space-between',
    marginBottom: 22,
  },
  card: {
    width: '48%',
  },
  imageWrapper: {
    width: '100%',
    aspectRatio: 1,
    backgroundColor: '#E5E1D8',
    borderRadius: 18,
    overflow: 'hidden',
    marginBottom: 8,
  },
  imagemFlor: {
    width: '100%',
    height: '100%',
  },
  nomeFlor: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1C1C1C',
    marginBottom: 6,
  },
  footerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  precoFlor: {
    fontSize: 13.5,
    fontWeight: '500',
    color: '#2C2C2C',
  },
  botaoAdicionar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#31473A',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 4,
  },
  botaoDesabilitado: {
    opacity: 0.7,
  },
  textoBotaoAdicionar: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  botaoNovoProduto: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#31473A',
    alignItems: 'center',
    justifyContent: 'center',
  },
    chipsWrapper: {
    marginBottom: 14,
  },
  chipsContainer: {
    paddingHorizontal: 14,
    gap: 8,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: '#2D4C39',
    backgroundColor: 'transparent',
  },
  chipAtivo: {
    backgroundColor: '#2D4C39',
  },
  chipTexto: {
    fontSize: 13.5,
    fontWeight: '600',
    color: '#2D4C39',
  },
  chipTextoAtivo: {
    color: '#FFFFFF',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FAF9F5',
    borderWidth: 1,
    borderColor: '#DED9CE',
    borderRadius: 16,
    marginHorizontal: 14,
    marginBottom: 12,
    paddingHorizontal: 12,
    height: 44,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#1C1C1C',
    paddingVertical: 0,
  },


});