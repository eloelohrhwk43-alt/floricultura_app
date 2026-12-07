import React, { useState, useCallback } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  Alert,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';

import {
  buscarCarrinhoPorUsuarioFirestore as buscarPedidosPorUsuario,
  deletarItemCarrinhoFirestore as deletarPedidoPorId,
  cadastrarPedidoFirestore,
} from '../firebaseDb';

const CHAVE_PIX = 'floricultura@contato.com.br';

export default function CarrinhoScreen({ navigation, route }) {
  const userId = route.params?.userId || route.params?.usuario?.id;

  const [pedidos, setPedidos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [finalizando, setFinalizando] = useState(false);

  const [endereco, setEndereco] = useState('');
  const [formaPagamento, setFormaPagamento] = useState('pix'); // 'pix' ou 'dinheiro'
  const [trocoPara, setTrocoPara] = useState('');
  const [pixCopiado, setPixCopiado] = useState(false);

  const carregarPedidos = useCallback(async () => {
    if (!userId) {
      setCarregando(false);
      return;
    }
    setCarregando(true);
    try {
      const listaDoBanco = await buscarPedidosPorUsuario(userId);
      setPedidos(listaDoBanco);
    } catch (error) {
      console.error('Erro ao buscar itens do carrinho no Firestore:', error);
      Alert.alert('Erro', 'Não foi possível carregar seu carrinho.');
    } finally {
      setCarregando(false);
    }
  }, [userId]);

  useFocusEffect(
    useCallback(() => {
      carregarPedidos();
    }, [carregarPedidos])
  );

  function handleDeletarPedido(pedidoId, descricaoPedido) {
    Alert.alert(
      'Remover Item',
      `Deseja remover "${descricaoPedido}" do carrinho?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Remover',
          style: 'destructive',
          onPress: async () => {
            try {
              await deletarPedidoPorId(pedidoId);
              await carregarPedidos();
            } catch (error) {
              console.error('Erro ao remover item do carrinho:', error);
              Alert.alert('Erro', 'Não foi possível remover o item.');
            }
          },
        },
      ]
    );
  }

  async function handleCopiarPix() {
    await Clipboard.setStringAsync(CHAVE_PIX);
    setPixCopiado(true);
    setTimeout(() => setPixCopiado(false), 2500);
  }

  function formatarData(dataIso) {
    if (!dataIso) return '';
    const data = new Date(dataIso);
    return data.toLocaleDateString('pt-BR');
  }

  const valorTotal = pedidos.reduce(
    (acc, item) => acc + (Number(item.valor) || 0),
    0
  );

  async function handleFinalizarPedido() {
    if (!endereco.trim()) {
      Alert.alert('Endereço obrigatório', 'Informe o endereço de entrega para continuar.');
      return;
    }

    if (formaPagamento === 'dinheiro' && trocoPara.trim() !== '') {
      const valorTroco = parseFloat(trocoPara.replace(',', '.'));
      if (isNaN(valorTroco) || valorTroco < valorTotal) {
        Alert.alert(
          'Valor inválido',
          'O valor para troco deve ser maior ou igual ao total do pedido.'
        );
        return;
      }
    }

    let detalhePagamento = 'Pix';
    if (formaPagamento === 'dinheiro') {
      detalhePagamento = trocoPara.trim()
        ? `Dinheiro (Troco para R$ ${parseFloat(trocoPara.replace(',', '.'))
            .toFixed(2)
            .replace('.', ',')})`
        : 'Dinheiro (Sem troco)';
    }

    setFinalizando(true);

    try {
      // 1. Monta a lista de itens do pedido consolidado
      const itensDoPedido = pedidos.map((item) => ({
        descricao: item.descricao,
        valor: Number(item.valor) || 0,
      }));

      // 2. Salva o pedido completo no Firestore
      await cadastrarPedidoFirestore({
        itens: itensDoPedido,
        valor: valorTotal,
        usuarioId: userId,
        formaPagamento: detalhePagamento,
        status: 'pendente',
        endereco: endereco.trim(),
      });

      // 3. Limpa os itens do carrinho no Firestore
      await Promise.all(pedidos.map((item) => deletarPedidoPorId(item.id)));

      // 4. Zera os estados locais
      setPedidos([]);
      setEndereco('');
      setTrocoPara('');

      Alert.alert(
        'Pedido Confirmado!',
        `Pagamento: ${detalhePagamento}\nEntrega: ${endereco.trim()}\nTotal: R$ ${valorTotal
          .toFixed(2)
          .replace('.', ',')}\nSeu pedido está sendo preparado.`,
        [
          {
            text: 'OK',
            onPress: () => navigation.navigate('CatalogoScreen', { userId }),
          },
        ],
        { cancelable: false }
      );
    } catch (error) {
      console.error('Erro ao finalizar pedido no Firestore:', error);
      Alert.alert('Erro', 'Não foi possível finalizar o pedido. Tente novamente.');
    } finally {
      setFinalizando(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Cabeçalho */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.botaoVoltarHeader}
          disabled={finalizando}
        >
          <Ionicons name="arrow-back" size={24} color="#2D4C39" />
        </TouchableOpacity>
        <Text style={styles.titulo}>Meu Carrinho ({pedidos.length})</Text>
        <View style={styles.placeholderRight} />
      </View>

      {carregando ? (
        <View style={styles.centroContainer}>
          <ActivityIndicator size="large" color="#2D4C39" />
          <Text style={styles.textoStatus}>Carregando itens...</Text>
        </View>
      ) : (
        <>
          <ScrollView
            contentContainerStyle={styles.scrollContainer}
            showsVerticalScrollIndicator={false}
          >
            {pedidos.length === 0 ? (
              <View style={styles.cardVazio}>
                <Ionicons name="cart-outline" size={42} color="#8C8980" />
                <Text style={styles.textoVazio}>
                  Seu carrinho está vazio no momento.
                </Text>
                <TouchableOpacity
                  style={styles.botaoIrCatalogo}
                  onPress={() => navigation.goBack()}
                >
                  <Text style={styles.textoBotaoIrCatalogo}>
                    Explorar Catálogo
                  </Text>
                </TouchableOpacity>
              </View>
            ) : (
              <>
                {pedidos.map((item) => (
                  <View key={item.id} style={styles.cardPedido}>
                    <View style={styles.headerPedido}>
                      <Text style={styles.descricaoPedido}>
                        {item.descricao}
                      </Text>

                      <TouchableOpacity
                        onPress={() =>
                          handleDeletarPedido(item.id, item.descricao)
                        }
                        style={styles.iconBotao}
                        disabled={finalizando}
                      >
                        <Ionicons
                          name="trash-outline"
                          size={20}
                          color="#DC2626"
                        />
                      </TouchableOpacity>
                    </View>

                    <View style={styles.divisor} />

                    <View style={styles.detalhesPedido}>
                      <Text style={styles.valorPedido}>
                        R$ {Number(item.valor).toFixed(2).replace('.', ',')}
                      </Text>
                      <Text style={styles.dataPedido}>
                        {formatarData(item.criadoEm)}
                      </Text>
                    </View>
                  </View>
                ))}

                {/* Card de Endereço de Entrega */}
                <View style={styles.cardEndereco}>
                  <Text style={styles.tituloSecaoCard}>
                    Endereço de Entrega
                  </Text>
                  <TextInput
                    style={styles.inputEndereco}
                    placeholder="Rua, número, bairro e complemento..."
                    placeholderTextColor="#8C8980"
                    value={endereco}
                    onChangeText={setEndereco}
                    editable={!finalizando}
                  />
                </View>
              </>
            )}
          </ScrollView>

          {/* Rodapé fixo com Pagamento, Total e Finalizar */}
          {pedidos.length > 0 && (
            <View style={styles.footerTotal}>
              <Text style={styles.tituloPagamento}>Forma de Pagamento</Text>

              <View style={styles.pagamentoRow}>
                <TouchableOpacity
                  style={[
                    styles.pagamentoOpcao,
                    formaPagamento === 'pix' && styles.pagamentoOpcaoAtiva,
                  ]}
                  onPress={() => setFormaPagamento('pix')}
                  disabled={finalizando}
                  activeOpacity={0.8}
                >
                  <Ionicons
                    name="qr-code-outline"
                    size={20}
                    color={formaPagamento === 'pix' ? '#FFFFFF' : '#2D4C39'}
                  />
                  <Text
                    style={[
                      styles.pagamentoTexto,
                      formaPagamento === 'pix' && styles.pagamentoTextoAtivo,
                    ]}
                  >
                    Pix
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.pagamentoOpcao,
                    formaPagamento === 'dinheiro' && styles.pagamentoOpcaoAtiva,
                  ]}
                  onPress={() => setFormaPagamento('dinheiro')}
                  disabled={finalizando}
                  activeOpacity={0.8}
                >
                  <Ionicons
                    name="cash-outline"
                    size={20}
                    color={
                      formaPagamento === 'dinheiro' ? '#FFFFFF' : '#2D4C39'
                    }
                  />
                  <Text
                    style={[
                      styles.pagamentoTexto,
                      formaPagamento === 'dinheiro' &&
                        styles.pagamentoTextoAtivo,
                    ]}
                  >
                    Dinheiro
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Área dinâmica conforme a forma de pagamento */}
              {formaPagamento === 'pix' ? (
                <View style={styles.boxDetalhePagamento}>
                  <View style={styles.pixInfo}>
                    <Text style={styles.detalheLabel}>Chave Pix (E-mail)</Text>
                    <Text style={styles.chavePixTexto}>{CHAVE_PIX}</Text>
                  </View>
                  <TouchableOpacity
                    style={styles.botaoCopiar}
                    onPress={handleCopiarPix}
                    activeOpacity={0.8}
                  >
                    <Ionicons
                      name={pixCopiado ? 'checkmark' : 'copy-outline'}
                      size={16}
                      color="#FFFFFF"
                    />
                    <Text style={styles.textoBotaoCopiar}>
                      {pixCopiado ? 'Copiado' : 'Copiar'}
                    </Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <View style={styles.boxDetalhePagamento}>
                  <Text style={styles.detalheLabel}>
                    Troco para quanto? (opcional)
                  </Text>
                  <View style={styles.trocoInputRow}>
                    <Text style={styles.cifrao}>R$</Text>
                    <TextInput
                      style={styles.inputTroco}
                      placeholder="Ex: 200,00"
                      placeholderTextColor="#8C8980"
                      keyboardType="decimal-pad"
                      value={trocoPara}
                      onChangeText={setTrocoPara}
                      editable={!finalizando}
                    />
                  </View>
                </View>
              )}

              <View style={styles.rowTotal}>
                <Text style={styles.labelTotal}>Total do Pedido</Text>
                <Text style={styles.valorTotal}>
                  R$ {valorTotal.toFixed(2).replace('.', ',')}
                </Text>
              </View>

              <TouchableOpacity
                style={[
                  styles.botaoFinalizar,
                  finalizando && styles.botaoDesabilitado,
                ]}
                onPress={handleFinalizarPedido}
                disabled={finalizando}
                activeOpacity={0.85}
              >
                {finalizando ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.textoBotaoFinalizar}>
                    Finalizar Pedido
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          )}
        </>
      )}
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
  botaoVoltarHeader: {
    width: 36,
    height: 36,
    justifyContent: 'center',
  },
  placeholderRight: {
    width: 36,
  },
  titulo: {
    fontSize: 20,
    fontWeight: '700',
    color: '#2D4C39',
  },
  centroContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },
  textoStatus: {
    fontSize: 14,
    color: '#64748B',
  },
  scrollContainer: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  cardVazio: {
    backgroundColor: '#FAF9F5',
    padding: 32,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#DED9CE',
    alignItems: 'center',
    marginTop: 40,
    gap: 12,
  },
  textoVazio: {
    color: '#6B6860',
    fontSize: 15,
    textAlign: 'center',
  },
  botaoIrCatalogo: {
    backgroundColor: '#2D4C39',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    marginTop: 6,
  },
  textoBotaoIrCatalogo: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
  },
  cardPedido: {
    backgroundColor: '#FAF9F5',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#DED9CE',
    marginBottom: 12,
  },
  headerPedido: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  descricaoPedido: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1C1C1C',
    flex: 1,
  },
  iconBotao: {
    padding: 4,
  },
  divisor: {
    height: 1,
    backgroundColor: '#ECE8DF',
    marginVertical: 10,
  },
  detalhesPedido: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  valorPedido: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2D4C39',
  },
  dataPedido: {
    fontSize: 12,
    color: '#8C8980',
  },
  cardEndereco: {
    backgroundColor: '#FAF9F5',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#DED9CE',
    marginTop: 4,
  },
  tituloSecaoCard: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2C2C2C',
    marginBottom: 8,
  },
  inputEndereco: {
    backgroundColor: '#F6F4EE',
    borderWidth: 1,
    borderColor: '#CFC9BD',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 44,
    fontSize: 14,
    color: '#1C1C1C',
  },
  footerTotal: {
    backgroundColor: '#FAF9F5',
    paddingHorizontal: 18,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#DED9CE',
  },
  tituloPagamento: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2C2C2C',
    marginBottom: 8,
  },
  pagamentoRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  pagamentoOpcao: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#2D4C39',
    backgroundColor: '#F6F4EE',
  },
  pagamentoOpcaoAtiva: {
    backgroundColor: '#2D4C39',
  },
  pagamentoTexto: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2D4C39',
  },
  pagamentoTextoAtivo: {
    color: '#FFFFFF',
  },
  boxDetalhePagamento: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F6F4EE',
    borderWidth: 1,
    borderColor: '#DED9CE',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
    gap: 10,
  },
  pixInfo: {
    flex: 1,
  },
  detalheLabel: {
    fontSize: 12,
    color: '#6B6860',
    fontWeight: '500',
  },
  chavePixTexto: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#2D4C39',
    marginTop: 2,
  },
  botaoCopiar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2D4C39',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    gap: 4,
  },
  textoBotaoCopiar: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  trocoInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FAF9F5',
    borderWidth: 1,
    borderColor: '#CFC9BD',
    borderRadius: 8,
    paddingHorizontal: 8,
    height: 36,
    width: 120,
  },
  cifrao: {
    fontSize: 13,
    fontWeight: '600',
    color: '#2D4C39',
    marginRight: 4,
  },
  inputTroco: {
    flex: 1,
    fontSize: 13.5,
    color: '#1C1C1C',
    padding: 0,
  },
  rowTotal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  labelTotal: {
    fontSize: 15,
    fontWeight: '600',
    color: '#2C2C2C',
  },
  valorTotal: {
    fontSize: 20,
    fontWeight: '700',
    color: '#2D4C39',
  },
  botaoFinalizar: {
    backgroundColor: '#2D4C39',
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  botaoDesabilitado: {
    opacity: 0.7,
  },
  textoBotaoFinalizar: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});