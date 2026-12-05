// ==========================================================================
// LOGIN DE USUÁRIOS — FINANÇAS+
// Mantém a mesma "API" do modelo de login da disciplina:
//   db_usuarios, usuarioCorrente, loginUser(), logoutUser(), addUser(),
//   carregarUsuarios(), LOGIN_URL, RETURN_URL
//
// Por enquanto os usuários ficam no localStorage do navegador.
// Quando houver banco de dados, basta trocar o conteúdo de
// carregarUsuarios(), loginUser() e addUser() por chamadas à API (fetch).
//
// Este arquivo é incluído no <head> de todas as páginas. Se ninguém estiver
// logado, a página redireciona para a tela de login.
// ==========================================================================

// Todas as páginas ficam em /modulos/<pasta>/, por isso os caminhos relativos
const LOGIN_URL = '../login/login.html';
const RETURN_URL = '../inicio/index.html';

const CHAVE_USUARIOS = 'db_usuarios';
const CHAVE_USUARIO_CORRENTE = 'usuarioCorrente';

// Usuários de teste criados na primeira vez que o site é aberto
const USUARIOS_INICIAIS = [
  { id: 1, login: 'admin', senha: '123', nome: 'Administrador do Sistema', email: 'admin@financasmais.com', perfil: 'admin' },
  { id: 2, login: 'user', senha: '123', nome: 'Usuário Comum', email: 'user@financasmais.com', perfil: 'comum' }
];

var db_usuarios = [];
var usuarioCorrente = {};

function lerUsuariosSalvos() {
  try {
    const dados = JSON.parse(localStorage.getItem(CHAVE_USUARIOS));
    return Array.isArray(dados) ? dados : null;
  } catch (erro) {
    return null;
  }
}

function salvarUsuarios() {
  localStorage.setItem(CHAVE_USUARIOS, JSON.stringify(db_usuarios));
}

// Carrega os usuários e executa a função recebida quando terminar
function carregarUsuarios(callback) {
  const salvos = lerUsuariosSalvos();
  if (salvos) {
    db_usuarios = salvos;
    // Contas antigas sem perfil: "admin" continua administrador, as demais viram usuário comum
    let mudou = false;
    db_usuarios.forEach(function (u) {
      if (!u.perfil) { u.perfil = u.login === 'admin' ? 'admin' : 'comum'; mudou = true; }
    });
    if (mudou) salvarUsuarios();
  } else {
    db_usuarios = USUARIOS_INICIAIS.slice();
    salvarUsuarios();
  }
  if (typeof callback === 'function') {
    callback();
  }
}

// Verifica login e senha. Retorna true se deu certo.
function loginUser(login, senha) {
  carregarUsuarios();
  const usuario = db_usuarios.find(function (u) {
    return u.login === String(login).trim() && u.senha === senha;
  });

  if (!usuario) {
    return false;
  }

  usuarioCorrente = { id: usuario.id, login: usuario.login, nome: usuario.nome, email: usuario.email, perfil: usuario.perfil };
  sessionStorage.setItem(CHAVE_USUARIO_CORRENTE, JSON.stringify(usuarioCorrente));
  return true;
}

function logoutUser() {
  usuarioCorrente = {};
  sessionStorage.removeItem(CHAVE_USUARIO_CORRENTE);
  window.location.href = LOGIN_URL;
}

// Cadastra um novo usuário. Retorna uma mensagem de erro ou '' se deu certo.
function addUser(nome, login, senha, email) {
  carregarUsuarios();
  login = String(login).trim();

  if (db_usuarios.some(function (u) { return u.login.toLowerCase() === login.toLowerCase(); })) {
    return 'Já existe um usuário com esse login.';
  }

  const novoId = db_usuarios.reduce(function (maior, u) { return Math.max(maior, Number(u.id) || 0); }, 0) + 1;
  db_usuarios.push({ id: novoId, login: login, senha: senha, nome: String(nome).trim(), email: String(email).trim(), perfil: 'comum' }); // quem se cadastra é sempre usuário comum
  salvarUsuarios();
  return '';
}

// Dados de cada usuário ficam em chaves separadas ("gastos:maria", "gastos:joao"),
// senão todo mundo que usa o mesmo navegador veria e somaria os mesmos dados.
function chaveDoUsuario(base) {
  return base + ':' + (usuarioCorrente.login || 'anonimo');
}

// Contas de teste recebem dados de exemplo; contas novas começam vazias
function ehContaDeTeste() {
  return usuarioCorrente.login === 'admin' || usuarioCorrente.login === 'user';
}

function ehAdmin() {
  return usuarioCorrente.perfil === 'admin';
}

function estaNaPaginaDeLogin() {
  return /\/login(\.html)?$/.test(window.location.pathname);
}

function initLoginApp() {
  try {
    usuarioCorrente = JSON.parse(sessionStorage.getItem(CHAVE_USUARIO_CORRENTE)) || {};
  } catch (erro) {
    usuarioCorrente = {};
  }

  // Sessões abertas antes da existência de perfis: descobre o perfil pelo cadastro
  if (usuarioCorrente.login && !usuarioCorrente.perfil) {
    carregarUsuarios();
    const cadastro = db_usuarios.find(function (u) { return u.login === usuarioCorrente.login; });
    usuarioCorrente.perfil = cadastro ? cadastro.perfil : 'comum';
    sessionStorage.setItem(CHAVE_USUARIO_CORRENTE, JSON.stringify(usuarioCorrente));
  }

  // Páginas protegidas: sem usuário logado, volta para o login
  if (!usuarioCorrente.login && !estaNaPaginaDeLogin()) {
    window.location.replace(LOGIN_URL);
  }
}

initLoginApp();
