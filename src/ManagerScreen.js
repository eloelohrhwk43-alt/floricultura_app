import React, { useState, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

import {
  buscarTodosProdutosFirestore,
  atualizarProdutoFirestore,
  deletarProdutoPorIdFirestore,
  buscarTodosPedidosFirestore,
  atualizarStatusPedidoFirestore,
  deletarPedidoPorIdFirestore,
} from '../firebaseDb';

const STATUS_OPCOES = ['pendente', 'pago', 'entregue', 'cancelado'];

const CATEGORIAS = [
  'Flores Corte',
  'Buquês',
  'Orquídeas',
  'Arranjos',
  'Plantas Ornamentais',
];

export default function ManagerScreen({ navigation, route }) {
  const usuario = route.params?.usuario;
  const userId = route.params?.userId || usuario?.id;
  const isAdmin = (route.params?.tipoUsuario || usuario?.tipo) === 'admin';

  // Trava de segurança para apenas administradores
  useEffect(() => {
    if (!isAdmin) {
      Alert.alert('Acesso Restrito', 'Área exclusiva para administradores.');
      navigation.goBack();
    }
  }, [isAdmin, navigation]);

  const [abaAtiva, setAbaAtiva] = useState('pedidos'); // 'pedidos' ou 'produtos'
  const [carregando, setCarregando] = useState(true);

  const [pedidos, setPedidos] = useState([]);
  const [produtos, setProdutos] = useState([]);

  // Estados do Modal de Edição de Produto
  const [modalEditarVisivel, setModalEditarVisivel] = useState(false);
  const [produtoEditando, setProdutoEditando] = useState(null);
  const [editNome, setEditNome] = useState('');
  const [editDescricao, setEditDescricao] = useState('');
  const [editCategoria, setEditCategoria] = useState('Flores Corte');
  const [editPreco, setEditPreco] = useState('');
  const [editEstoque, setEditEstoque] = useState('');
  const [salvandoEdicao, setSalvandoEdicao] = useState(false);

  const carregarDados = useCallback(async () => {
    setCarregando(true);
    try {
      const [listaPedidos, listaProdutos] = await Promise.all([
        buscarTodosPedidosFirestore(),
        buscarTodosProdutosFirestore(),
      ]);
      setPedidos(listaPedidos);
      setProdutos(listaProdutos);
    } catch (error) {
      console.error('Erro ao carregar dados no ManagerScreen:', error);
      Alert.alert('Erro', 'Não foi possível carregar os dados de gerenciamento.');
    } finally {
      setCarregando(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (isAdmin) {
        carregarDados();
      }
    }, [isAdmin, carregarDados])
  );

  // --- AÇÕES DE PEDIDOS ---
  async function handleMudarStatusPedido(pedidoId, novoStatus) {
    try {
      await atualizarStatusPedidoFirestore(pedidoId, novoStatus);
      await carregarDados();
    } catch (error) {
      console.error('Erro ao atualizar status:', error);
      Alert.alert('Erro', 'Não foi possível atualizar o status do pedido.');
    }
  }

  function handleDeletarPedido(pedidoId) {
    Alert.alert(
      'Excluir Pedido',
      'Tem certeza que deseja apagar este pedido permanentemente?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              await deletarPedidoPorIdFirestore(pedidoId);
              await carregarDados();
            } catch (error) {
              console.error('Erro ao deletar pedido:', error);
              Alert.alert('Erro', 'Não foi possível excluir o pedido.');
            }
          },
        },
      ]
    );
  }

  // --- AÇÕES DE PRODUTOS ---
  function abrirModalEditarProduto(produto) {
    setProdutoEditando(produto);
    setEditNome(produto.nome || '');
    setEditDescricao(produto.descricao || '');
    setEditCategoria(produto.categoria || 'Flores Corte');
    setEditPreco(String(produto.precoVenda ?? '').replace('.', ','));
    setEditEstoque(String(produto.estoqueAtual ?? 0));
    setModalEditarVisivel(true);
  }

  async function handleSalvarEdicaoProduto() {
    if (!editNome.trim() || !editPreco.trim()) {
      Alert.alert('Aviso', 'Nome e preço de venda são obrigatórios.');
      return;
    }

    setSalvandoEdicao(true);
    try {
      await atualizarProdutoFirestore(produtoEditando.id, {
        nome: editNome,
        descricao: editDescricao,
        categoria: editCategoria,
        precoVenda: editPreco,
        estoqueAtual: editEstoque,
      });

      setModalEditarVisivel(false);
      setProdutoEditando(null);
      await carregarDados();
      Alert.alert('Sucesso', 'Produto atualizado!');
    } catch (error) {
      console.error('Erro ao atualizar produto:', error);
      Alert.alert('Erro', 'Não foi possível salvar as alterações.');
    } finally {
      setSalvandoEdicao(false);
    }
  }

  function handleDeletarProduto(produtoId, nomeProduto) {
    Alert.alert(
      'Excluir Produto',
      `Deseja remover "${nomeProduto}" do catálogo?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              await deletarProdutoPorIdFirestore(produtoId);
              await carregarDados();
            } catch (error) {
              console.error('Erro ao deletar produto:', error);
              Alert.alert('Erro', 'Não foi possível excluir o produto.');
            }
          },
        },
      ]
    );
  }

  function corBadgeStatus(status) {
    switch (status) {
      case 'pago':
        return { bg: '#DCFCE7', text: '#166534' };
      case 'entregue':
        return { bg: '#DBEAFE', text: '#1E40AF' };
      case 'cancelado':
        return { bg: '#FEE2E2', text: '#991B1B' };
      default:
        return { bg: '#FEF3C7', text: '#92400E' };
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Cabeçalho */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.iconBtnHeader}
        >
          <Ionicons name="arrow-back" size={24} color="#2D4C39" />
        </TouchableOpacity>
        <Text style={styles.titulo}>Gerenciamento</Text>
        <TouchableOpacity
          onPress={() =>
            navigation.navigate('CadastrarProdutoScreen', { userId, usuario })
          }
          style={styles.btnNovoHeader}
        >
          <Ionicons name="add" size={22} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* Seletor de Abas (Pedidos / Produtos) */}
      <View style={styles.tabsRow}>
        <TouchableOpacity
          style={[styles.tabBtn, abaAtiva === 'pedidos' && styles.tabBtnAtiva]}
          onPress={() => setAbaAtiva('pedidos')}
        >
          <Text
            style={[
              styles.tabText,
              abaAtiva === 'pedidos' && styles.tabTextAtiva,
            ]}
          >
            Pedidos ({pedidos.length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabBtn, abaAtiva === 'produtos' && styles.tabBtnAtiva]}
          onPress={() => setAbaAtiva('produtos')}
        >
          <Text
            style={[
              styles.tabText,
              abaAtiva === 'produtos' && styles.tabTextAtiva,
            ]}
          >
            Produtos ({produtos.length})
          </Text>
        </TouchableOpacity>
      </View>

      {carregando ? (
        <View style={styles.centro}>
          <ActivityIndicator size="large" color="#2D4C39" />
          <Text style={styles.textoStatus}>Carregando dados...</Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {abaAtiva === 'pedidos' ? (
            pedidos.length === 0 ? (
              <Text style={styles.textoVazio}>Nenhum pedido registrado.</Text>
            ) : (
              pedidos.map((pedido) => {
                const badge = corBadgeStatus(pedido.status);
                return (
                  <View key={pedido.id} style={styles.card}>
                    <View style={styles.rowBetween}>
                      <View
                        style={[
                          styles.statusBadge,
                          { backgroundColor: badge.bg },
                        ]}
                      >
                        <Text
                          style={[styles.statusText, { color: badge.text }]}
                        >
                          {(pedido.status || 'pendente').toUpperCase()}
                        </Text>
                      </View>

                      <TouchableOpacity
                        onPress={() => handleDeletarPedido(pedido.id)}
                      >
                        <Ionicons
                          name="trash-outline"
                          size={20}
                          color="#DC2626"
                        />
                      </TouchableOpacity>
                    </View>

                    <Text style={styles.cardTitle}>
                      Total: R${' '}
                      {Number(pedido.valor || 0).toFixed(2).replace('.', ',')}
                    </Text>
                    <Text style={styles.cardSub}>
                      Pagamento: {pedido.formaPagamento}
                    </Text>
                    <Text style={styles.cardSub}>
                      Entrega: {pedido.endereco || 'Não informado'}
                    </Text>

                    {Array.isArray(pedido.itens) && pedido.itens.length > 0 && (
                      <View style={styles.itensBox}>
                        {pedido.itens.map((it, idx) => (
                          <Text key={idx} style={styles.itemLinha}>
                            • {it.descricao} (R${' '}
                            {Number(it.valor).toFixed(2).replace('.', ',')})
                          </Text>
                        ))}
                      </View>
                    )}

                    {/* Chips para trocar status */}
                    <View style={styles.statusChipsRow}>
                      {STATUS_OPCOES.map((st) => {
                        const selecionado = pedido.status === st;
                        return (
                          <TouchableOpacity
                            key={st}
                            style={[
                              styles.statusChip,
                              selecionado && styles.statusChipAtivo,
                            ]}
                            onPress={() =>
                              handleMudarStatusPedido(pedido.id, st)
                            }
                          >
                            <Text
                              style={[
                                styles.statusChipText,
                                selecionado && styles.statusChipTextAtivo,
                              ]}
                            >
                              {st}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>
                );
              })
            )
          ) : produtos.length === 0 ? (
            <Text style={styles.textoVazio}>Nenhum produto cadastrado.</Text>
          ) : (
            produtos.map((prod) => (
              <View key={prod.id} style={styles.card}>
                <View style={styles.rowBetween}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.cardTitle}>{prod.nome}</Text>
                    <Text style={styles.cardSub}>
                      {prod.categoria} • Estoque: {prod.estoqueAtual ?? 0} un.
                    </Text>
                    <Text style={styles.precoProduto}>
                      R${' '}
                      {Number(prod.precoVenda || 0)
                        .toFixed(2)
                        .replace('.', ',')}
                    </Text>
                  </View>

                  <View style={styles.acoesProduto}>
                    <TouchableOpacity
                      style={styles.btnEditar}
                      onPress={() => abrirModalEditarProduto(prod)}
                    >
                      <Ionicons
                        name="create-outline"
                        size={19}
                        color="#2D4C39"
                      />
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.btnExcluir}
                      onPress={() => handleDeletarProduto(prod.id, prod.nome)}
                    >
                      <Ionicons
                        name="trash-outline"
                        size={19}
                        color="#DC2626"
                      />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            ))
          )}
        </ScrollView>
      )}

      {/* Modal de Edição de Produto */}
      <Modal
        visible={modalEditarVisivel}
        transparent
        animationType="slide"
        onRequestClose={() => setModalEditarVisivel(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.rowBetween}>
              <Text style={styles.modalTitulo}>Editar Produto</Text>
              <TouchableOpacity onPress={() => setModalEditarVisivel(false)}>
                <Ionicons name="close" size={24} color="#2C2C2C" />
              </TouchableOpacity>
            </View>

            <Text style={styles.label}>Nome</Text>
            <TextInput
              style={styles.input}
              value={editNome}
              onChangeText={setEditNome}
            />

            <Text style={styles.label}>Descrição</Text>
            <TextInput
              style={styles.input}
              value={editDescricao}
              onChangeText={setEditDescricao}
            />

            <Text style={styles.label}>Categoria</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ marginBottom: 10 }}
            >
              {CATEGORIAS.map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.catChip,
                    editCategoria === cat && styles.catChipAtiva,
                  ]}
                  onPress={() => setEditCategoria(cat)}
                >
                  <Text
                    style={[
                      styles.catChipText,
                      editCategoria === cat && styles.catChipTextAtiva,
                    ]}
                  >
                    {cat}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <View style={styles.rowInputs}>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Preço (R$)</Text>
                <TextInput
                  style={styles.input}
                  keyboardType="decimal-pad"
                  value={editPreco}
                  onChangeText={setEditPreco}
                />
              </View>

              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Estoque</Text>
                <TextInput
                  style={styles.input}
                  keyboardType="number-pad"
                  value={editEstoque}
                  onChangeText={setEditEstoque}
                />
              </View>
            </View>

            <TouchableOpacity
              style={styles.btnSalvar}
              onPress={handleSalvarEdicaoProduto}
              disabled={salvandoEdicao}
            >
              {salvandoEdicao ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.btnSalvarTexto}>Salvar Alterações</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F6F4EE',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  iconBtnHeader: {
    width: 36,
    height: 36,
    justifyContent: 'center',
  },
  btnNovoHeader: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#2D4C39',
    alignItems: 'center',
    justifyContent: 'center',
  },
  titulo: {
    fontSize: 20,
    fontWeight: '700',
    color: '#2D4C39',
  },
  tabsRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 10,
    marginBottom: 14,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#2D4C39',
    alignItems: 'center',
  },
  tabBtnAtiva: {
    backgroundColor: '#2D4C39',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2D4C39',
  },
  tabTextAtiva: {
    color: '#FFFFFF',
  },
  centro: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  textoStatus: {
    color: '#64748B',
    fontSize: 14,
  },
  textoVazio: {
    textAlign: 'center',
    color: '#6B6860',
    marginTop: 40,
    fontSize: 15,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 28,
  },
  card: {
    backgroundColor: '#FAF9F5',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#DED9CE',
    padding: 15,
    marginBottom: 12,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1C1C1C',
    marginTop: 6,
  },
  cardSub: {
    fontSize: 13,
    color: '#57534E',
    marginTop: 2,
  },
  precoProduto: {
    fontSize: 15,
    fontWeight: '700',
    color: '#2D4C39',
    marginTop: 4,
  },
  itensBox: {
    backgroundColor: '#F6F4EE',
    borderRadius: 10,
    padding: 10,
    marginTop: 8,
    gap: 3,
  },
  itemLinha: {
    fontSize: 12.5,
    color: '#2C2C2C',
  },
  statusChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 12,
  },
  statusChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#2D4C39',
  },
  statusChipAtivo: {
    backgroundColor: '#2D4C39',
  },
  statusChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#2D4C39',
  },
  statusChipTextAtivo: {
    color: '#FFFFFF',
  },
  acoesProduto: {
    flexDirection: 'row',
    gap: 8,
  },
  btnEditar: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#E8EDE9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnExcluir: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#FEE2E2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    paddingHorizontal: 18,
  },
  modalCard: {
    backgroundColor: '#FAF9F5',
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: '#DED9CE',
  },
  modalTitulo: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2D4C39',
    marginBottom: 12,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#2C2C2C',
    marginBottom: 4,
  },
  input: {
    backgroundColor: '#F6F4EE',
    borderWidth: 1,
    borderColor: '#CFC9BD',
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 42,
    fontSize: 14,
    color: '#1C1C1C',
    marginBottom: 10,
  },
  catChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#2D4C39',
    marginRight: 6,
  },
  catChipAtiva: {
    backgroundColor: '#2D4C39',
  },
  catChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#2D4C39',
  },
  catChipTextAtiva: {
    color: '#FFFFFF',
  },
  rowInputs: {
    flexDirection: 'row',
    gap: 10,
  },
  btnSalvar: {
    backgroundColor: '#2D4C39',
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  btnSalvarTexto: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
});