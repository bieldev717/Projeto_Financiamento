function verificarLogin() {
  const usuarioLogado = localStorage.getItem("financity_usuario_logado")
  return usuarioLogado ? JSON.parse(usuarioLogado) : null
}

function logout() {
  localStorage.removeItem("financity_usuario_logado")
  window.location.href = "login.html"
}

function verificarLoginComparacao() {
  const usuario = verificarLogin()
  if (!usuario) {
    window.location.href = "login.html"
    return null
  }
  return usuario
}

function carregarComparacao() {
  const usuario = verificarLoginComparacao()
  if (!usuario) return

  const simulacao = JSON.parse(localStorage.getItem("financity_comparacao_temp"))
  if (!simulacao) {
    window.location.href = "historico.html"
    return
  }

  exibirComparacao(simulacao)
  gerarGrafico(simulacao)

  const userInfo = document.getElementById("userInfo")
  userInfo.innerHTML = `
    <span style="color: white; margin-left: 20px;">Olá, ${usuario.nome.split(" ")[0]}</span>
    <button onclick="fazerLogout()" style="background: transparent; border: 1px solid white; color: white; padding: 0.5rem 1rem; margin-left: 10px; border-radius: 5px; cursor: pointer;">Sair</button>
  `
}

function exibirComparacao(simulacao) {
  const container = document.getElementById("comparacaoContainer")

  const header = `
    <div class="comparacao-header">
      <h3>${simulacao.tipoNome}</h3>
      <p>Valor: ${formatarMoeda(simulacao.valor)} | Prazo: ${simulacao.prazo} meses | Renda: ${formatarMoeda(simulacao.renda)}</p>
    </div>
  `

  const tabela = `
    <table class="tabela-comparacao">
      <thead>
        <tr>
          <th>Posição</th>
          <th>Instituição</th>
          <th>Taxa (% a.m.)</th>
          <th>Parcela</th>
          <th>Total a Pagar</th>
          <th>Juros Total</th>
          <th>Economia vs 1º</th>
        </tr>
      </thead>
      <tbody>
        ${simulacao.opcoes
          .map(
            (opcao, i) => `
          <tr class="${i === 0 ? "melhor-opcao" : ""}">
            <td>${i + 1}º</td>
            <td><strong>${opcao.banco}</strong></td>
            <td>${opcao.taxa.toFixed(2)}%</td>
            <td>${formatarMoeda(opcao.parcela)}</td>
            <td>${formatarMoeda(opcao.totalPago)}</td>
            <td>${formatarMoeda(opcao.jurosTotal)}</td>
            <td>${i === 0 ? "-" : formatarMoeda(opcao.totalPago - simulacao.opcoes[0].totalPago)}</td>
          </tr>
        `,
          )
          .join("")}
      </tbody>
    </table>
  `

  container.innerHTML = header + tabela
}

function gerarGrafico(simulacao) {
  const ctx = document.getElementById("graficoEvolucao").getContext("2d")

  const datasets = simulacao.opcoes.slice(0, 3).map((opcao, i) => {
    const cores = ["#667eea", "#28a745", "#ffc107"]
    const dados = []
    let saldo = simulacao.valor

    for (let mes = 0; mes <= simulacao.prazo; mes++) {
      dados.push(saldo)
      if (mes < simulacao.prazo) {
        const juros = saldo * (opcao.taxa / 100)
        const amortizacao = opcao.parcela - juros
        saldo -= amortizacao
      }
    }

    return {
      label: opcao.banco,
      data: dados,
      borderColor: cores[i],
      backgroundColor: cores[i] + "20",
      tension: 0.4,
    }
  })

  window.Chart = window.Chart || {}
  window.Chart.Line =
    window.Chart.Line ||
    ((ctx, config) => {
      new window.Chart(ctx, config)
    })

  new window.Chart(ctx, {
    type: "line",
    data: {
      labels: Array.from({ length: simulacao.prazo + 1 }, (_, i) => `${i}m`),
      datasets: datasets,
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          position: "top",
        },
        title: {
          display: true,
          text: "Evolução do Saldo Devedor",
        },
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            callback: (value) => formatarMoeda(value),
          },
        },
      },
    },
  })
}

function formatarMoeda(valor) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
}

function fazerLogout() {
  if (confirm("Deseja realmente sair?")) {
    logout()
  }
}

window.addEventListener("DOMContentLoaded", carregarComparacao)
