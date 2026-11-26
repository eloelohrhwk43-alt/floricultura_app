import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TextInput, 
  TouchableOpacity, 
  Alert, 
  ScrollView,
  ActivityIndicator 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

// Importações atualizadas para usar as funções do Firestore
import { 
  cadastrarPedidoFirestore as cadastrarPedido, 
  buscarPedidosPorUsuarioFirestore as buscarPedidosPorUsuario, 
  deletarPedidoPorIdFirestore as deletarPedidoPorId 
} from '../firebaseDb';

export default function CadastrarPedidoScreen({ navigation, route }) {
  const userId = route.params?.userId;

  const [nome, setNome] = useState('');
  const [estoque, setEstoque] = useState('');
  const [descricao, setDescricao] = useState('');
  const [valor, setValor] = useState('');
  const [pedidos, setPedidos] = useState([]);
  const [salvando, setSalvando] = useState(false);

  async function carregarPedidos() {
    if (!userId) return;
    try {
      const listaDoBanco = await buscarPedidosPorUsuario(userId);
      setPedidos(listaDoBanco);
    } catch (error) {
      console.error('Erro ao buscar pedidos no Firestore:', error);
    }
  }

  useEffect(() => {
    carregarPedidos();
  }, [userId]);

  function limparFormulario() {
    setDescricao('');
    setValor('');
  }

  async function handleSalvarPedido() {
    if (!descricao.trim() || !valor.trim()) {
      Alert.alert('Aviso', 'Por favor, preencha o nome do produto e o preço de venda.');
      return;
    }

    setSalvando(true);

    try {
      await cadastrarPedido(descricao.trim(), valor.trim(), userId);
      Alert.alert('Sucesso', 'Cadastro realizado com sucesso!');
      limparFormulario();
      await carregarPedidos();
    } catch (error) {
      console.error('Erro ao salvar no Firestore:', error);
      Alert.alert('Erro', 'Não foi possível salvar na nuvem.');
    } finally {
      setSalvando(false);
    }
  }

  function handleDeletarPedido(pedidoId, descricaoPedido) {
    Alert.alert(
      'Excluir Registro',
      `Deseja realmente remover "${descricaoPedido}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              await deletarPedidoPorId(pedidoId);
              await carregarPedidos();
            } catch (error) {
              console.error('Erro ao deletar no Firestore:', error);
            }
          },
        },
      ]
    );
  }

  function formatarData(dataIso) {
    if (!dataIso) return 'N/A';
    const data = new Date(dataIso);
    return data.toLocaleDateString('pt-BR');
  }

  return (
    <ScrollView contentContainerStyle={styles.scrollContainer}>
      <View style={styles.container}>
        <Text style={styles.titulo}>Novo Cadastro</Text>
        <Text style={styles.subtitulo}>
          Adicione um novo item para a conta
        </Text>

        {/* --- FORMULÁRIO DE INCLUSÃO --- */}
        <View style={styles.cardFormulario}>
          <Text style={styles.label}>Nome do produto</Text>
          <TextInput
            style={styles.input}
            placeholder="Ex: Buquê de Verão"
            placeholderTextColor="#94A3B8"
            value={nome}
            onChangeText={setNome}
            editable={!salvando}
          />

          <Text style={styles.label}>Preço da Venda</Text>
          <TextInput
            style={styles.input}
            placeholder="Ex: 145.00"
            placeholderTextColor="#94A3B8"
            keyboardType="decimal-pad"
            value={valor}
            onChangeText={setValor}
            editable={!salvando}
          />

          <Text style={styles.label}>Descrição</Text>
          <TextInput
            style={styles.input}
            placeholder="Ex: Composição detalhada"
            placeholderTextColor="#94A3B8"
            value={descricao}
            onChangeText={setDescricao}
            editable={!salvando}
          />

          <Text style={styles.label}>Estoque Atual</Text>
          <TextInput
            style={styles.input}
            placeholder=""
            placeholderTextColor="#94A3B8"
            keyboardType="decimal-pad"
            value={estoque}
            onChangeText={setEstoque}
            editable={!salvando}
          />

          <TouchableOpacity 
            style={[
              styles.botao, 
              salvando && styles.botaoDesabilitado
            ]} 
            onPress={handleSalvarPedido}
            disabled={salvando}
          >
            {salvando ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <Text style={styles.textoBotao}>SALVAR</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* --- LISTAGEM --- */}
        <Text style={styles.tituloSecao}>Itens Cadastrados ({pedidos.length})</Text>

        {pedidos.length === 0 ? (
          <View style={styles.cardVazio}>
            <Text style={styles.textoVazio}>Nenhum item cadastrado ainda.</Text>
          </View>
        ) : (
          pedidos.map((item) => (
            <View key={item.id} style={styles.cardPedido}>
              <View style={styles.headerPedido}>
                <View style={styles.infoDescricao}>
                  <Text style={styles.descricaoPedido}>{item.descricao}</Text>
                </View>

                <View style={styles.containerAcoes}>
                  <TouchableOpacity 
                    onPress={() => handleDeletarPedido(item.id, item.descricao)}
                    style={styles.iconBotao}
                    disabled={salvando}
                  >
                    <Ionicons name="trash-outline" size={18} color="#EF4444" />
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.divisor} />

              <View style={styles.detalhesPedido}>
                <Text style={styles.valorPedido}>
                  R$ {Number(item.valor).toFixed(2).replace('.', ',')}
                </Text>
                <Text style={styles.dataPedido}>{formatarData(item.criadoEm)}</Text>
              </View>
            </View>
          ))
        )}

        <TouchableOpacity 
          style={styles.botaoVoltar} 
          onPress={() => navigation.goBack()}
          disabled={salvando}
        >
          <Text style={styles.textoBotaoVoltar}>Voltar ao Painel</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContainer: {
    flexGrow: 1,
    backgroundColor: '#F8FAFC',
  },
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 24,
  },
  titulo: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#0F172A',
    textAlign: 'center',
  },
  subtitulo: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    marginBottom: 20,
    marginTop: 4,
  },
  cardFormulario: {
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#334155',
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
    marginBottom: 14,
  },
  botao: {
    height: 48,
    backgroundColor: '#0284C7',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 4,
  },
  botaoDesabilitado: {
    opacity: 0.7,
  },
  textoBotao: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
  tituloSecao: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0F172A',
    marginBottom: 12,
  },
  cardVazio: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    marginBottom: 16,
  },
  textoVazio: {
    color: '#94A3B8',
    fontSize: 14,
  },
  cardPedido: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 12,
  },
  headerPedido: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  infoDescricao: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  descricaoPedido: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  containerAcoes: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconBotao: {
    padding: 4,
  },
  divisor: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 10,
  },
  detalhesPedido: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  valorPedido: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#16A34A',
  },
  dataPedido: {
    fontSize: 12,
    color: '#64748B',
  },
  botaoVoltar: {
    alignItems: 'center',
    padding: 12,
    marginTop: 8,
    marginBottom: 16,
  },
  textoBotaoVoltar: {
    color: '#0284C7',
    fontSize: 14,
    fontWeight: '600',
  },
});