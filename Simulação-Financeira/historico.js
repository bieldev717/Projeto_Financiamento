// Declare the verificarLogin function before using it
function verificarLogin() {
  // Implementation of verificarLogin function
  // This is a placeholder implementation
  // return { cpf: "12345678901", nome: "John Doe" }
}

function verificarLoginHistorico() {
  const usuario = verificarLogin()
  if (!usuario) {
    window.location.href = "login.html"
    return null
  }
  return usuario
}

function carregarHistorico() {
  const usuario = verificarLoginHistorico()
  if (!usuario) return

  const historico = JSON.parse(localStorage.getItem(`financity_historico_${usuario.cpf}`)) || []
  const tipos = JSON.parse(localStorage.getItem("financity_tipos_financiamento")) || []

  const selectFiltro = document.getElementById("filtroTipo")
  selectFiltro.innerHTML = '<option value="">Todos os Tipos</option>'
  tipos.forEach((tipo) => {
    const option = document.createElement("option")
    option.value = tipo.chave
    option.textContent = tipo.nome
    selectFiltro.appendChild(option)
  })

  exibirHistorico(historico)

  const userInfo = document.getElementById("userInfo")
  userInfo.innerHTML = `
    <span style="color: white; margin-left: 20px;">Olá, ${usuario.nome.split(" ")[0]}</span>
    <button onclick="fazerLogout()" style="background: transparent; border: 1px solid white; color: white; padding: 0.5rem 1rem; margin-left: 10px; border-radius: 5px; cursor: pointer;">Sair</button>
  `
}

function exibirHistorico(historico) {
  const lista = document.getElementById("listaHistorico")

  if (historico.length === 0) {
    lista.innerHTML = "<p>Nenhuma simulação realizada ainda.</p>"
    return
  }

  lista.innerHTML = historico
    .map(
      (sim, index) => `
    <div class="historico-item">
      <div class="historico-header">
        <h4>${sim.tipoNome}</h4>
        <span class="data">${new Date(sim.data).toLocaleString("pt-BR")}</span>
      </div>
      <div class="historico-detalhes">
        <p><strong>Valor:</strong> ${formatarMoeda(sim.valor)}</p>
        <p><strong>Prazo:</strong> ${sim.prazo} meses</p>
        <p><strong>Renda:</strong> ${formatarMoeda(sim.renda)}</p>
        <p><strong>Melhores Opções:</strong> ${sim.opcoes.length}</p>
      </div>
      <div class="historico-acoes">
        <button onclick="verDetalhes(${index})" class="btn-primary">Ver Detalhes</button>
        <button onclick="exportarPDF(${index})" class="btn-secondary">Exportar PDF</button>
        <button onclick="excluirSimulacao(${index})" class="btn-excluir">Excluir</button>
      </div>
    </div>
  `,
    )
    .join("")
}

function verDetalhes(index) {
  const usuario = verificarLoginHistorico()
  if (!usuario) return

  const historico = JSON.parse(localStorage.getItem(`financity_historico_${usuario.cpf}`)) || []
  const simulacao = historico[index]

  localStorage.setItem("financity_comparacao_temp", JSON.stringify(simulacao))
  window.location.href = "comparacao.html"
}

function exportarPDF(index) {
  const usuario = verificarLoginHistorico()
  if (!usuario) return

  const historico = JSON.parse(localStorage.getItem(`financity_historico_${usuario.cpf}`)) || []
  const simulacao = historico[index]

  const { jsPDF } = window.jspdf
  const doc = new jsPDF()

  doc.setFontSize(18)
  doc.text("FinanCity - Simulação de Financiamento", 20, 20)

  doc.setFontSize(12)
  doc.text(`Tipo: ${simulacao.tipoNome}`, 20, 35)
  doc.text(`Valor: ${formatarMoeda(simulacao.valor)}`, 20, 45)
  doc.text(`Prazo: ${simulacao.prazo} meses`, 20, 55)
  doc.text(`Renda: ${formatarMoeda(simulacao.renda)}`, 20, 65)
  doc.text(`Data: ${new Date(simulacao.data).toLocaleString("pt-BR")}`, 20, 75)

  doc.text("Melhores Ofertas:", 20, 90)

  let y = 100
  simulacao.opcoes.slice(0, 5).forEach((opcao, i) => {
    doc.text(`${i + 1}. ${opcao.banco}`, 25, y)
    doc.text(`   Taxa: ${opcao.taxa.toFixed(2)}% a.m.`, 25, y + 7)
    doc.text(`   Parcela: ${formatarMoeda(opcao.parcela)}`, 25, y + 14)
    doc.text(`   Total: ${formatarMoeda(opcao.totalPago)}`, 25, y + 21)
    y += 35
  })

  doc.save(`simulacao_${simulacao.tipoNome}_${new Date().getTime()}.pdf`)
}

function excluirSimulacao(index) {
  if (!confirm("Deseja realmente excluir esta simulação?")) return

  const usuario = verificarLoginHistorico()
  if (!usuario) return

  const historico = JSON.parse(localStorage.getItem(`financity_historico_${usuario.cpf}`)) || []
  historico.splice(index, 1)
  localStorage.setItem(`financity_historico_${usuario.cpf}`, JSON.stringify(historico))

  carregarHistorico()
}

document.getElementById("filtroTipo").addEventListener("change", (e) => {
  const usuario = verificarLoginHistorico()
  if (!usuario) return

  let historico = JSON.parse(localStorage.getItem(`financity_historico_${usuario.cpf}`)) || []

  if (e.target.value) {
    historico = historico.filter((sim) => sim.tipo === e.target.value)
  }

  aplicarOrdenacao(historico)
})

document.getElementById("ordenacao").addEventListener("change", () => {
  const usuario = verificarLoginHistorico()
  if (!usuario) return

  let historico = JSON.parse(localStorage.getItem(`financity_historico_${usuario.cpf}`)) || []

  const filtroTipo = document.getElementById("filtroTipo").value
  if (filtroTipo) {
    historico = historico.filter((sim) => sim.tipo === filtroTipo)
  }

  aplicarOrdenacao(historico)
})

function aplicarOrdenacao(historico) {
  const ordenacao = document.getElementById("ordenacao").value

  switch (ordenacao) {
    case "recente":
      historico.sort((a, b) => new Date(b.data) - new Date(a.data))
      break
    case "antigo":
      historico.sort((a, b) => new Date(a.data) - new Date(b.data))
      break
    case "maior":
      historico.sort((a, b) => b.valor - a.valor)
      break
    case "menor":
      historico.sort((a, b) => a.valor - b.valor)
      break
  }

  exibirHistorico(historico)
}

document.getElementById("btnLimparHistorico").addEventListener("click", () => {
  if (!confirm("Tem certeza que deseja limpar todo o histórico? Esta ação não pode ser desfeita.")) return

  const usuario = verificarLoginHistorico()
  if (!usuario) return

  localStorage.removeItem(`financity_historico_${usuario.cpf}`)
  carregarHistorico()
})

function formatarMoeda(valor) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
}

function fazerLogout() {
  if (confirm("Deseja realmente sair?")) {
    logout()
  }
}

// Declare the logout function before using it
function logout() {
  // Implementation of logout function
  // This is a placeholder implementation
  window.location.href = "login.html"
}

window.addEventListener("DOMContentLoaded", carregarHistorico)
