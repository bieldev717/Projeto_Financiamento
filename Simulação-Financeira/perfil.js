// Declare the verificarLogin function
function verificarLogin() {
  // Placeholder for the actual login verification logic
  return JSON.parse(localStorage.getItem("financity_usuario_logado"))
}

function verificarLoginPerfil() {
  const usuario = verificarLogin()
  if (!usuario) {
    window.location.href = "login.html"
    return null
  }
  return usuario
}

function carregarDadosPerfil() {
  const usuario = verificarLoginPerfil()
  if (!usuario) return

  document.getElementById("nome").value = usuario.nome
  document.getElementById("email").value = usuario.email
  document.getElementById("cpf").value = usuario.cpf
  document.getElementById("telefone").value = usuario.telefone || ""
  document.getElementById("rendaPerfil").value = usuario.renda || ""

  atualizarEstatisticas(usuario)
  carregarFavoritos(usuario)

  const userInfo = document.getElementById("userInfo")
  userInfo.innerHTML = `
    <span style="color: white; margin-left: 20px;">Olá, ${usuario.nome.split(" ")[0]}</span>
    <button onclick="fazerLogout()" style="background: transparent; border: 1px solid white; color: white; padding: 0.5rem 1rem; margin-left: 10px; border-radius: 5px; cursor: pointer;">Sair</button>
  `
}

function atualizarEstatisticas(usuario) {
  const historico = JSON.parse(localStorage.getItem(`financity_historico_${usuario.cpf}`)) || []
  const favoritos = JSON.parse(localStorage.getItem(`financity_favoritos_${usuario.cpf}`)) || []

  document.getElementById("totalSimulacoes").textContent = historico.length
  document.getElementById("totalFavoritos").textContent = favoritos.length

  if (historico.length > 0) {
    const ultima = new Date(historico[0].data)
    document.getElementById("ultimaSimulacao").textContent = ultima.toLocaleDateString("pt-BR")
  }
}

function carregarFavoritos(usuario) {
  const favoritos = JSON.parse(localStorage.getItem(`financity_favoritos_${usuario.cpf}`)) || []
  const listaFavoritos = document.getElementById("listaFavoritos")

  if (favoritos.length === 0) {
    listaFavoritos.innerHTML = "<p>Nenhum banco favorito ainda.</p>"
    return
  }

  listaFavoritos.innerHTML = favoritos
    .map(
      (banco) => `
    <div class="favorito-item">
      <span>${banco}</span>
      <button onclick="removerFavorito('${banco}')" class="btn-excluir">Remover</button>
    </div>
  `,
    )
    .join("")
}

function removerFavorito(banco) {
  const usuario = verificarLoginPerfil()
  if (!usuario) return

  let favoritos = JSON.parse(localStorage.getItem(`financity_favoritos_${usuario.cpf}`)) || []
  favoritos = favoritos.filter((f) => f !== banco)
  localStorage.setItem(`financity_favoritos_${usuario.cpf}`, JSON.stringify(favoritos))

  carregarFavoritos(usuario)
  atualizarEstatisticas(usuario)
}

document.getElementById("formPerfil").addEventListener("submit", (e) => {
  e.preventDefault()

  const usuario = verificarLoginPerfil()
  if (!usuario) return

  usuario.nome = document.getElementById("nome").value
  usuario.email = document.getElementById("email").value
  usuario.telefone = document.getElementById("telefone").value
  usuario.renda = Number.parseFloat(document.getElementById("rendaPerfil").value)

  localStorage.setItem("financity_usuario_logado", JSON.stringify(usuario))

  const usuarios = JSON.parse(localStorage.getItem("financity_usuarios")) || []
  const index = usuarios.findIndex((u) => u.cpf === usuario.cpf)
  if (index !== -1) {
    usuarios[index] = usuario
    localStorage.setItem("financity_usuarios", JSON.stringify(usuarios))
  }

  alert("Dados atualizados com sucesso!")
})

// Declare the logout function
function logout() {
  localStorage.removeItem("financity_usuario_logado")
}

function fazerLogout() {
  if (confirm("Deseja realmente sair?")) {
    logout()
  }
}

window.addEventListener("DOMContentLoaded", carregarDadosPerfil)
