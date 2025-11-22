// Declare the verificarLogin and logout functions before using them
function verificarLogin() {
  // Implementation of verificarLogin function
  // This is a placeholder implementation
  return { nome: "John Doe" }
}

function logout() {
  // Implementation of logout function
  // This is a placeholder implementation
  window.location.href = "login.html"
}

function verificarLoginCalc() {
  const usuario = verificarLogin()
  if (!usuario) {
    window.location.href = "login.html"
    return null
  }
  return usuario
}

function inicializarCalculadoras() {
  const usuario = verificarLoginCalc()
  if (!usuario) return

  const userInfo = document.getElementById("userInfo")
  userInfo.innerHTML = `
    <span style="color: white; margin-left: 20px;">Olá, ${usuario.nome.split(" ")[0]}</span>
    <button onclick="fazerLogout()" style="background: transparent; border: 1px solid white; color: white; padding: 0.5rem 1rem; margin-left: 10px; border-radius: 5px; cursor: pointer;">Sair</button>
  `
}

document.getElementById("formAntecipacao").addEventListener("submit", (e) => {
  e.preventDefault()

  const parcela = Number.parseFloat(document.getElementById("parcelaAntecipacao").value)
  const restantes = Number.parseInt(document.getElementById("parcelasRestantes").value)
  const taxa = Number.parseFloat(document.getElementById("taxaAntecipacao").value) / 100
  const antecipar = Number.parseInt(document.getElementById("quantasAntecipar").value)

  if (antecipar > restantes) {
    alert("Quantidade de parcelas a antecipar não pode ser maior que as restantes!")
    return
  }

  let valorPresente = 0
  for (let i = 1; i <= antecipar; i++) {
    valorPresente += parcela / Math.pow(1 + taxa, i)
  }

  const economiaJuros = parcela * antecipar - valorPresente
  const novasRestantes = restantes - antecipar

  const resultado = document.getElementById("resultadoAntecipacao")
  resultado.innerHTML = `
    <h4>Resultado</h4>
    <p><strong>Valor a Pagar Hoje:</strong> ${formatarMoeda(valorPresente)}</p>
    <p><strong>Economia em Juros:</strong> ${formatarMoeda(economiaJuros)}</p>
    <p><strong>Parcelas Restantes:</strong> ${novasRestantes}</p>
    <p><strong>Valor Total que Pagaria sem Antecipação:</strong> ${formatarMoeda(parcela * antecipar)}</p>
  `
  resultado.style.display = "block"
})

document.getElementById("formEntrada").addEventListener("submit", (e) => {
  e.preventDefault()

  const valorTotal = Number.parseFloat(document.getElementById("valorTotalEntrada").value)
  const poupanca = Number.parseFloat(document.getElementById("poupancaMensal").value)
  const percentual = Number.parseFloat(document.getElementById("percentualEntrada").value) / 100

  const valorEntrada = valorTotal * percentual
  const mesesNecessarios = Math.ceil(valorEntrada / poupanca)
  const valorFinanciar = valorTotal - valorEntrada

  const resultado = document.getElementById("resultadoEntrada")
  resultado.innerHTML = `
    <h4>Resultado</h4>
    <p><strong>Valor da Entrada Necessária:</strong> ${formatarMoeda(valorEntrada)}</p>
    <p><strong>Tempo para Juntar:</strong> ${mesesNecessarios} meses</p>
    <p><strong>Valor a Financiar:</strong> ${formatarMoeda(valorFinanciar)}</p>
    <p><strong>Data Estimada:</strong> ${new Date(Date.now() + mesesNecessarios * 30 * 24 * 60 * 60 * 1000).toLocaleDateString("pt-BR")}</p>
  `
  resultado.style.display = "block"
})

document.getElementById("formRefinanciamento").addEventListener("submit", (e) => {
  e.preventDefault()

  const saldo = Number.parseFloat(document.getElementById("saldoDevedor").value)
  const taxaAtual = Number.parseFloat(document.getElementById("taxaAtual").value) / 100
  const taxaNova = Number.parseFloat(document.getElementById("taxaNova").value) / 100
  const prazo = Number.parseInt(document.getElementById("prazoRestante").value)

  const parcelaAtual = calcularParcela(saldo, taxaAtual * 100, prazo)
  const parcelaNova = calcularParcela(saldo, taxaNova * 100, prazo)

  const totalAtual = parcelaAtual * prazo
  const totalNovo = parcelaNova * prazo
  const economia = totalAtual - totalNovo

  const resultado = document.getElementById("resultadoRefinanciamento")
  resultado.innerHTML = `
    <h4>Resultado</h4>
    <p><strong>Parcela Atual:</strong> ${formatarMoeda(parcelaAtual)}</p>
    <p><strong>Nova Parcela:</strong> ${formatarMoeda(parcelaNova)}</p>
    <p><strong>Economia por Mês:</strong> ${formatarMoeda(parcelaAtual - parcelaNova)}</p>
    <p><strong>Economia Total:</strong> ${formatarMoeda(economia)}</p>
    <p class="${economia > 0 ? "economia-positiva" : "economia-negativa"}">
      ${economia > 0 ? "Vale a pena refinanciar!" : "Não compensa refinanciar"}
    </p>
  `
  resultado.style.display = "block"
})

function calcularParcela(valor, taxa, prazo) {
  const taxaMensal = taxa / 100
  const coeficiente = taxaMensal * Math.pow(1 + taxaMensal, prazo)
  const denominador = Math.pow(1 + taxaMensal, prazo) - 1
  return (valor * coeficiente) / denominador
}

function formatarMoeda(valor) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
}

function fazerLogout() {
  if (confirm("Deseja realmente sair?")) {
    logout()
  }
}

window.addEventListener("DOMContentLoaded", inicializarCalculadoras)
