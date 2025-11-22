const USUARIOS_KEY = "financity_usuarios"
const USUARIO_LOGADO_KEY = "financity_usuario_logado"

// Formatar CPF
function formatarCPF(cpf) {
  cpf = cpf.replace(/\D/g, "")
  cpf = cpf.replace(/(\d{3})(\d)/, "$1.$2")
  cpf = cpf.replace(/(\d{3})(\d)/, "$1.$2")
  cpf = cpf.replace(/(\d{3})(\d{1,2})$/, "$1-$2")
  return cpf
}

// Formatar Telefone
function formatarTelefone(telefone) {
  telefone = telefone.replace(/\D/g, "")
  telefone = telefone.replace(/(\d{2})(\d)/, "($1) $2")
  telefone = telefone.replace(/(\d{5})(\d)/, "$1-$2")
  return telefone
}

// Validar CPF
function validarCPF(cpf) {
  cpf = cpf.replace(/\D/g, "")
  if (cpf.length !== 11) return false

  let soma = 0
  let resto

  for (let i = 1; i <= 9; i++) {
    soma = soma + Number.parseInt(cpf.substring(i - 1, i)) * (11 - i)
  }
  resto = (soma * 10) % 11

  if (resto === 10 || resto === 11) resto = 0
  if (resto !== Number.parseInt(cpf.substring(9, 10))) return false

  soma = 0
  for (let i = 1; i <= 10; i++) {
    soma = soma + Number.parseInt(cpf.substring(i - 1, i)) * (12 - i)
  }
  resto = (soma * 10) % 11

  if (resto === 10 || resto === 11) resto = 0
  if (resto !== Number.parseInt(cpf.substring(10, 11))) return false

  return true
}

// Carregar usuários
function carregarUsuarios() {
  const dados = localStorage.getItem(USUARIOS_KEY)
  return dados ? JSON.parse(dados) : []
}

// Salvar usuários
function salvarUsuarios(usuarios) {
  localStorage.setItem(USUARIOS_KEY, JSON.stringify(usuarios))
}

// Verificar se usuário está logado
function verificarLogin() {
  const usuarioLogado = localStorage.getItem(USUARIO_LOGADO_KEY)
  return usuarioLogado ? JSON.parse(usuarioLogado) : null
}

// Fazer logout
function logout() {
  localStorage.removeItem(USUARIO_LOGADO_KEY)
  window.location.href = "login.html"
}

// Página de Registro
if (document.getElementById("formRegistro")) {
  // Máscaras de input
  document.getElementById("cpf").addEventListener("input", (e) => {
    e.target.value = formatarCPF(e.target.value)
  })

  document.getElementById("telefone").addEventListener("input", (e) => {
    e.target.value = formatarTelefone(e.target.value)
  })

  document.getElementById("formRegistro").addEventListener("submit", (e) => {
    e.preventDefault()

    const nome = document.getElementById("nome").value
    const cpf = document.getElementById("cpf").value
    const email = document.getElementById("email").value
    const telefone = document.getElementById("telefone").value
    const senha = document.getElementById("senha").value
    const confirmarSenha = document.getElementById("confirmarSenha").value
    const mensagemErro = document.getElementById("mensagemErro")

    // Validações
    if (!validarCPF(cpf)) {
      mensagemErro.textContent = "CPF inválido!"
      mensagemErro.style.display = "block"
      return
    }

    if (senha !== confirmarSenha) {
      mensagemErro.textContent = "As senhas não coincidem!"
      mensagemErro.style.display = "block"
      return
    }

    const usuarios = carregarUsuarios()

    // Verificar se CPF ou email já existem
    const cpfLimpo = cpf.replace(/\D/g, "")
    const usuarioExistente = usuarios.find((u) => u.cpf === cpfLimpo || u.email === email)

    if (usuarioExistente) {
      mensagemErro.textContent = "CPF ou email já cadastrado!"
      mensagemErro.style.display = "block"
      return
    }

    // Criar novo usuário
    const novoUsuario = {
      id: Date.now(),
      nome: nome,
      cpf: cpfLimpo,
      email: email,
      telefone: telefone.replace(/\D/g, ""),
      senha: senha,
      dataCadastro: new Date().toISOString(),
    }

    usuarios.push(novoUsuario)
    salvarUsuarios(usuarios)

    const usuarioLogado = {
      id: novoUsuario.id,
      nome: novoUsuario.nome,
      email: novoUsuario.email,
      cpf: novoUsuario.cpf,
    }

    localStorage.setItem(USUARIO_LOGADO_KEY, JSON.stringify(usuarioLogado))

    alert("Cadastro realizado com sucesso!")
    window.location.href = "index.html"
  })
}

// Página de Login
if (document.getElementById("formLogin")) {
  document.getElementById("formLogin").addEventListener("submit", (e) => {
    e.preventDefault()

    const emailOuCpf = document.getElementById("emailLogin").value
    const senha = document.getElementById("senhaLogin").value
    const mensagemErro = document.getElementById("mensagemErro")

    const usuarios = carregarUsuarios()
    const cpfLimpo = emailOuCpf.replace(/\D/g, "")

    // Buscar usuário por email ou CPF
    const usuario = usuarios.find((u) => u.email === emailOuCpf || u.cpf === cpfLimpo)

    if (!usuario || usuario.senha !== senha) {
      mensagemErro.textContent = "Email/CPF ou senha incorretos!"
      mensagemErro.style.display = "block"
      return
    }

    // Salvar usuário logado (sem a senha)
    const usuarioLogado = {
      id: usuario.id,
      nome: usuario.nome,
      email: usuario.email,
      cpf: usuario.cpf,
    }

    localStorage.setItem(USUARIO_LOGADO_KEY, JSON.stringify(usuarioLogado))
    window.location.href = "index.html"
  })
}
