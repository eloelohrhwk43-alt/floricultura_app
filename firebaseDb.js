import { db } from './firebaseConfig';
import { 
  collection, 
  addDoc, 
  getDocs, 
  query, 
  where, 
  doc,
  getDoc,
  deleteDoc, 
  updateDoc 
} from 'firebase/firestore';

// ==========================================
// 👤 FUNÇÕES DE USUÁRIOS
// ==========================================

// 1. CADASTRAR USUÁRIO
export async function cadastrarUsuarioFirestore(nome, email, senha) {
  const emailTratado = email.trim().toLowerCase();

  // Verifica se o e-mail já existe na coleção 'usuarios'
  const q = query(collection(db, 'usuarios'), where('email', '==', emailTratado));
  const querySnapshot = await getDocs(q);

  if (!querySnapshot.empty) {
    throw new Error('EMAIL_EXISTS');
  }

  // Salva na coleção 'usuarios' no Firestore
  return await addDoc(collection(db, 'usuarios'), {
    nome: nome.trim(),
    email: emailTratado,
    senha: senha,
    criadoEm: new Date().toISOString(),
    tipo:'cliente'
  });
}


// Dicionário inteligente por palavras-chave no nome ou categoria
export function obterImagemAutomatica(nome = '', categoria = '') {
  const texto = `${nome} ${categoria}`.toLowerCase();

  if (texto.includes('rosa')) {
    return 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=500&q=80';
  }
  if (texto.includes('orquídea') || texto.includes('orquidea')) {
    return 'https://images.unsplash.com/photo-1566928401218-a68565423d58?w=500&q=80';
  }
  if (texto.includes('girassol')) {
    return 'https://images.unsplash.com/photo-1597848212624-a19eb35e2651?w=500&q=80';
  }
  if (texto.includes('tulipa')) {
    return 'https://images.unsplash.com/photo-1520763185298-1b434c919102?w=500&q=80';
  }
  if (texto.includes('margarida')) {
    return 'https://images.unsplash.com/photo-1468327768560-75b778cbb551?w=500&q=80';
  }
  if (texto.includes('lírio') || texto.includes('lirio')) {
    return 'https://images.unsplash.com/photo-1508610048659-a06b669e3321?w=500&q=80';
  }
  if (texto.includes('lavanda')) {
    return 'https://images.unsplash.com/photo-1528756514091-dee5ecaa3278?w=500&q=80';
  }
  if (texto.includes('suculenta') || texto.includes('cacto') || texto.includes('planta')) {
    return 'https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?w=500&q=80';
  }
  if (texto.includes('buquê') || texto.includes('buque') || texto.includes('arranjo')) {
    return 'https://images.unsplash.com/photo-1563241527-3004b7be0ffd?w=500&q=80';
  }

  // Fallback padrão caso nenhuma palavra-chave bata
  return 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?w=500&q=80';
}


// 2. BUSCAR TODOS OS USUÁRIOS (Para testes/listagem)
export async function buscarTodosUsuariosFirestore() {
  const querySnapshot = await getDocs(collection(db, 'usuarios'));
  const listaUsuarios = [];

  querySnapshot.forEach((documento) => {
    listaUsuarios.push({
      id: documento.id,
      ...documento.data()
    });
  });

  return listaUsuarios;
}


// BUSCAR USUÁRIO POR ID NO FIRESTORE
export async function buscarUsuarioPorIdFirestore(idDoc) {
  const userRef = doc(db, 'usuarios', idDoc);
  const docSnap = await getDoc(userRef);

  if (docSnap.exists()) {
    return {
      id: docSnap.id,
      ...docSnap.data()
    };
  }

  return null;
}


// 3. AUTENTICAR USUÁRIO (LOGIN)
export async function autenticarUsuarioFirestore(email, senha) {
  const emailTratado = email.trim().toLowerCase();
  
  const q = query(
    collection(db, 'usuarios'), 
    where('email', '==', emailTratado),
    where('senha', '==', senha)
  );
  
  const querySnapshot = await getDocs(q);

  if (querySnapshot.empty) {
    return null; // Usuário não encontrado ou senha incorreta
  }

  // Retorna os dados do primeiro usuário encontrado com seu ID do Firestore
  const docSnap = querySnapshot.docs[0];
  return {
    id: docSnap.id,
    ...docSnap.data()
  };
}


// 1. CADASTRAR PRODUTO 
export async function cadastrarProdutoFirestore(dadosProduto) {

  const imagemGerada =
    dadosProduto.imagemUrl ||
    obterImagemAutomatica(dadosProduto.nome, dadosProduto.categoria);
  const docRef = await addDoc(collection(db, 'produtos'), {
    nome: dadosProduto.nome.trim(),
    descricao: dadosProduto.descricao ? dadosProduto.descricao.trim() : '',
    categoria: dadosProduto.categoria,
    precoVenda: parseFloat(dadosProduto.precoVenda) || 0,
    custo: dadosProduto.custo !== null ? parseFloat(dadosProduto.custo) : null,
    estoqueAtual: parseInt(dadosProduto.estoqueAtual, 10) || 0,
    imagemUrl: imagemGerada,
    usuarioId: dadosProduto.usuarioId || 'anonimo',
    criadoEm: new Date().toISOString()
  });

  console.log('Produto salvo com ID:', docRef.id, '| URL:', imagemGerada);
  return docRef;
}


// 2. BUSCAR TODOS OS PRODUTOS (Para listar no CatalogoScreen)
export async function buscarTodosProdutosFirestore() {
  const querySnapshot = await getDocs(collection(db, 'produtos'));
  const listaProdutos = [];

  querySnapshot.forEach((documento) => {
    listaProdutos.push({
      id: documento.id,
      ...documento.data()
    });
  });

  return listaProdutos;
}
// BUSCAR TODOS OS PEDIDOS (Usada no ManagerScreen)
export async function buscarTodosPedidosFirestore() {
  const querySnapshot = await getDocs(collection(db, 'pedidos'));
  const listaPedidos = [];

  querySnapshot.forEach((documento) => {
    listaPedidos.push({
      id: documento.id,
      ...documento.data(),
    });
  });

  return listaPedidos;
}


// CADASTRAR PEDIDO FINALIZADO (Usada no CarrinhoScreen)
// ==========================================
// 1. FUNÇÕES DO CARRINHO (Itens antes de finalizar)
// ==========================================

export async function adicionarItemCarrinhoFirestore(descricao, valor, usuarioId) {
  const valorNum = parseFloat(String(valor).replace(',', '.')) || 0;

  const docRef = await addDoc(collection(db, 'carrinho'), {
    descricao: descricao.trim(),
    valor: valorNum,
    usuarioId: usuarioId || 'anonimo',
    criadoEm: new Date().toISOString(),
  });

  return docRef;
}

export async function buscarCarrinhoPorUsuarioFirestore(usuarioId) {
  const q = query(
    collection(db, 'carrinho'),
    where('usuarioId', '==', usuarioId)
  );

  const querySnapshot = await getDocs(q);
  const lista = [];

  querySnapshot.forEach((documento) => {
    lista.push({
      id: documento.id,
      ...documento.data(),
    });
  });

  return lista;
}

export async function deletarItemCarrinhoFirestore(idDoc) {
  const itemRef = doc(db, 'carrinho', idDoc);
  return await deleteDoc(itemRef);
}


// CADASTRAR PEDIDO FINALIZADO (Usada no CarrinhoScreen)
export async function cadastrarPedidoFirestore({
  itens = [],
  valor,
  usuarioId,
  formaPagamento = 'pix',
  status = 'pendente',
  endereco = '',
}) {
  const valorNum = parseFloat(String(valor).replace(',', '.')) || 0;

  const docRef = await addDoc(collection(db, 'pedidos'), {
    itens,
    endereco: endereco.trim(),
    valor: valorNum,
    usuarioId: usuarioId || 'anonimo',
    formaPagamento: formaPagamento.trim(),
    status: status.trim(),
    criadoEm: new Date().toISOString(),
  });

  console.log('Pedido salvo com ID:', docRef.id);
  return docRef;
}

// BUSCAR PEDIDOS DO USUÁRIO
export async function buscarPedidosPorUsuarioFirestore(usuarioId) {
  const q = query(
    collection(db, 'pedidos'),
    where('usuarioId', '==', usuarioId)
  );

  const querySnapshot = await getDocs(q);
  const listaPedidos = [];

  querySnapshot.forEach((documento) => {
    listaPedidos.push({
      id: documento.id,
      ...documento.data(),
    });
  });

  return listaPedidos;
}

// ATUALIZAR PEDIDO
export async function atualizarPedidoFirestore(idDoc, descricao, valor) {
  const valorNum = parseFloat(valor.toString().replace(',', '.')) || 0;
  const pedidoRef = doc(db, 'pedidos', idDoc);

  return await updateDoc(pedidoRef, {
    descricao: descricao.trim(),
    valor: valorNum,
  });
}

// DELETAR PEDIDO
export async function deletarPedidoPorIdFirestore(idDoc) {
  const pedidoRef = doc(db, 'pedidos', idDoc);
  return await deleteDoc(pedidoRef);
}

// ATUALIZAR STATUS DO PEDIDO (pendente -> pago / entregue / cancelado)
export async function atualizarStatusPedidoFirestore(idDoc, novoStatus) {
  const pedidoRef = doc(db, 'pedidos', idDoc);

  return await updateDoc(pedidoRef, {
    status: novoStatus.trim(),
    atualizadoEm: new Date().toISOString(),
  });
}


// ATUALIZAR PRODUTO (Usada na ManagerScreen)
export async function atualizarProdutoFirestore(idDoc, dadosAtualizados) {
  const produtoRef = doc(db, 'produtos', idDoc);

  return await updateDoc(produtoRef, {
    nome: dadosAtualizados.nome.trim(),
    descricao: dadosAtualizados.descricao ? dadosAtualizados.descricao.trim() : '',
    categoria: dadosAtualizados.categoria,
    precoVenda: parseFloat(String(dadosAtualizados.precoVenda).replace(',', '.')) || 0,
    estoqueAtual: parseInt(dadosAtualizados.estoqueAtual, 10) || 0,
    atualizadoEm: new Date().toISOString(),
  });
}

// DELETAR PRODUTO (Usada na ManagerScreen)
export async function deletarProdutoPorIdFirestore(idDoc) {
  const produtoRef = doc(db, 'produtos', idDoc);
  return await deleteDoc(produtoRef);
}