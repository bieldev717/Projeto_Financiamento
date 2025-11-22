// Banco de dados simulado (localStorage)
const STORAGE_KEY = "financity_bancos"

// Funções de autenticação
function verificarLogin() {
  const usuarioLogado = localStorage.getItem("financity_usuario_logado")
  return usuarioLogado ? JSON.parse(usuarioLogado) : null
}

function logout() {
  localStorage.removeItem("financity_usuario_logado")
  window.location.href = "login.html"
}

// Inicializar com dados padrão se não existir
function inicializarDados() {
  if (!localStorage.getItem(STORAGE_KEY)) {
    const bancosIniciais = [
      {
        id: 1,
        nome: "Banco Nacional",
        taxas: {
          pessoal: 2.5,
          veiculo: 1.8,
          imovel: 0.9,
          reforma: 1.5,
        },
      },
      {
        id: 2,
        nome: "Caixa Federal",
        taxas: {
          pessoal: 2.8,
          veiculo: 1.9,
          imovel: 0.85,
          reforma: 1.6,
        },
      },
      {
        id: 3,
        nome: "Banco do Brasil",
        taxas: {
          pessoal: 2.6,
          veiculo: 1.7,
          imovel: 0.88,
          reforma: 1.4,
        },
      },
      {
        id: 4,
        nome: "Itaú Crédito",
        taxas: {
          pessoal: 2.9,
          veiculo: 2.0,
          imovel: 0.95,
          reforma: 1.7,
        },
      },
      {
        id: 5,
        nome: "Santander Financeira",
        taxas: {
          pessoal: 2.7,
          veiculo: 1.85,
          imovel: 0.92,
          reforma: 1.55,
        },
      },
    ]
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bancosIniciais))
  }
}

// Carregar bancos do localStorage
function carregarBancos() {
  const dados = localStorage.getItem(STORAGE_KEY)
  return dados ? JSON.parse(dados) : []
}

// Calcular parcela usando Price
function calcularParcela(valor, taxa, prazo) {
  const taxaMensal = taxa / 100

  // Fórmula Price: P = V * (i * (1 + i)^n) / ((1 + i)^n - 1)
  const coeficiente = taxaMensal * Math.pow(1 + taxaMensal, prazo)
  const denominador = Math.pow(1 + taxaMensal, prazo) - 1

  const parcela = (valor * coeficiente) / denominador

  return parcela
}

// Formatar moeda
function formatarMoeda(valor) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
}

// Handler do formulário
document.getElementById("formSimulacao").addEventListener("submit", (e) => {
  e.preventDefault()

  const tipo = document.getElementById("tipoFinanciamento").value
  const valor = Number.parseFloat(document.getElementById("valorDesejado").value)
  const prazo = Number.parseInt(document.getElementById("prazo").value)
  const renda = Number.parseFloat(document.getElementById("renda").value)

  const configRenda = carregarConfiguracaoRenda()
  const rendaMinimaExigida = configRenda[tipo] || 0

  // Verificar se a renda atende ao mínimo exigido
  if (renda < rendaMinimaExigida) {
    const divResultados = document.getElementById("resultados")
    const listaOpcoes = document.getElementById("listaOpcoes")

    listaOpcoes.innerHTML = `
      <p style="text-align: center; color: #dc3545; font-size: 1.2rem;">
        Renda insuficiente para este tipo de financiamento.<br>
        Renda mínima exigida: ${formatarMoeda(rendaMinimaExigida)}<br>
        Sua renda informada: ${formatarMoeda(renda)}
      </p>
    `
    divResultados.style.display = "block"
    divResultados.scrollIntoView({ behavior: "smooth" })
    return
  }

  console.log("[v0] Simulação iniciada:", { tipo, valor, prazo, renda })

  const bancos = carregarBancos()
  console.log("[v0] Bancos carregados:", bancos.length)

  const opcoes = []

  bancos.forEach((banco) => {
    const taxa = banco.taxas[tipo]

    if (!taxa) {
      console.log("[v0] Taxa não encontrada para", banco.nome, "tipo:", tipo)
      return
    }

    const parcela = calcularParcela(valor, taxa, prazo)
    const totalPago = parcela * prazo
    const jurosTotal = totalPago - valor

    console.log("[v0]", banco.nome, "- Parcela:", parcela.toFixed(2))

    opcoes.push({
      banco: banco.nome,
      taxa: taxa,
      parcela: parcela,
      totalPago: totalPago,
      jurosTotal: jurosTotal,
    })
  })

  console.log("[v0] Opções encontradas:", opcoes.length)

  // Ordenar por menor parcela
  opcoes.sort((a, b) => a.parcela - b.parcela)

  exibirResultados(opcoes, valor, prazo)
})

function carregarTiposFinanciamento() {
  const dados = localStorage.getItem("financity_tipos_financiamento")
  return dados
    ? JSON.parse(dados)
    : [
        { chave: "pessoal", nome: "Crédito Pessoal", rendaMinima: 0 },
        { chave: "veiculo", nome: "Financiamento de Veículo", rendaMinima: 0 },
        { chave: "imovel", nome: "Financiamento Imobiliário", rendaMinima: 0 },
        { chave: "reforma", nome: "Reforma e Construção", rendaMinima: 0 },
      ]
}

// Funções de autenticação
window.addEventListener("DOMContentLoaded", () => {
  inicializarDados()

  // Carregar tipos de financiamento e popular o select
  const tipos = carregarTiposFinanciamento()
  const selectTipo = document.getElementById("tipoFinanciamento")

  // Limpar opções existentes (exceto a primeira)
  while (selectTipo.options.length > 1) {
    selectTipo.remove(1)
  }

  // Adicionar opções dinamicamente
  tipos.forEach((tipo) => {
    const option = document.createElement("option")
    option.value = tipo.chave
    option.textContent = tipo.nome
    selectTipo.appendChild(option)
  })

  const usuarioLogado = verificarLogin()
  const formSimulacao = document.getElementById("formSimulacao")
  const avisoLogin = document.getElementById("avisoLogin")
  const userInfo = document.getElementById("userInfo")

  if (usuarioLogado) {
    formSimulacao.style.display = "block"
    avisoLogin.style.display = "none"

    userInfo.innerHTML = `
      <span style="color: white; margin-left: 20px;">Olá, ${usuarioLogado.nome.split(" ")[0]}</span>
      <button onclick="fazerLogout()" style="background: transparent; border: 1px solid white; color: white; padding: 0.5rem 1rem; margin-left: 10px; border-radius: 5px; cursor: pointer;">Sair</button>
    `
  } else {
    formSimulacao.style.display = "none"
    avisoLogin.style.display = "block"
  }
})

function carregarConfiguracaoRenda() {
  const tipos = carregarTiposFinanciamento()
  const config = {}
  tipos.forEach((tipo) => {
    config[tipo.chave] = tipo.rendaMinima
  })
  return config
}

function fazerLogout() {
  if (confirm("Deseja realmente sair?")) {
    logout()
  }
}

function exibirResultados(opcoes, valor, prazo) {
  const divResultados = document.getElementById("resultados")
  const listaOpcoes = document.getElementById("listaOpcoes")

  if (opcoes.length === 0) {
    listaOpcoes.innerHTML =
      '<p style="text-align: center; color: #dc3545; font-size: 1.2rem;">Nenhuma opção disponível para seu perfil. Tente aumentar o prazo ou reduzir o valor.</p>'
    divResultados.style.display = "block"
    divResultados.scrollIntoView({ behavior: "smooth" })
    return
  }

  listaOpcoes.innerHTML = ""

  opcoes.forEach((opcao, index) => {
    const div = document.createElement("div")
    div.className = "opcao-financiamento"

    const badge =
      index === 0
        ? '<span style="background: #28a745; color: white; padding: 0.3rem 0.8rem; border-radius: 20px; font-size: 0.9rem; margin-left: 10px;">Melhor Opção</span>'
        : ""

    const usuario = verificarLogin()
    const favoritos = JSON.parse(localStorage.getItem(`financity_favoritos_${usuario.cpf}`)) || []
    const isFavorito = favoritos.includes(opcao.banco)
    const avaliacoes = JSON.parse(localStorage.getItem("financity_avaliacoes")) || {}
    const avaliacao = avaliacoes[opcao.banco] || { nota: 0, total: 0 }
    const notaMedia = avaliacao.total > 0 ? (avaliacao.nota / avaliacao.total).toFixed(1) : "N/A"

    div.innerHTML = `
            <h5>
                ${opcao.banco} ${badge}
                <button onclick="toggleFavorito('${opcao.banco}')" class="btn-favorito" style="background: ${isFavorito ? "#ffc107" : "#ddd"}; border: none; padding: 0.3rem 0.8rem; border-radius: 5px; cursor: pointer; margin-left: 10px;">
                    ${isFavorito ? "★ Favorito" : "☆ Favoritar"}
                </button>
                <span style="margin-left: 10px; color: #ffc107;">★ ${notaMedia} (${avaliacao.total} avaliações)</span>
            </h5>
            <div class="detalhes">
                <div class="detalhe-item">
                    <strong>Valor Financiado</strong>
                    <span>${formatarMoeda(valor)}</span>
                </div>
                <div class="detalhe-item">
                    <strong>Taxa de Juros</strong>
                    <span>${opcao.taxa.toFixed(2)}% a.m.</span>
                </div>
                <div class="detalhe-item">
                    <strong>Parcelas</strong>
                    <span>${prazo}x de ${formatarMoeda(opcao.parcela)}</span>
                </div>
                <div class="detalhe-item">
                    <strong>Total a Pagar</strong>
                    <span>${formatarMoeda(opcao.totalPago)}</span>
                </div>
            </div>
            <p style="color: #666; margin: 1rem 0;">Total de juros: ${formatarMoeda(opcao.jurosTotal)}</p>
            <div style="display: flex; gap: 10px;">
                <button class="btn-contratar" onclick="contratarFinanciamento('${opcao.banco}')">Contratar</button>
                <button class="btn-secondary" onclick="avaliarBanco('${opcao.banco}')">Avaliar</button>
            </div>
        `

    listaOpcoes.appendChild(div)
  })

  salvarNoHistorico(valor, prazo, opcoes)

  divResultados.style.display = "block"
  divResultados.scrollIntoView({ behavior: "smooth" })
}

function toggleFavorito(banco) {
  const usuario = verificarLogin()
  if (!usuario) return

  let favoritos = JSON.parse(localStorage.getItem(`financity_favoritos_${usuario.cpf}`)) || []

  if (favoritos.includes(banco)) {
    favoritos = favoritos.filter((f) => f !== banco)
  } else {
    favoritos.push(banco)
  }

  localStorage.setItem(`financity_favoritos_${usuario.cpf}`, JSON.stringify(favoritos))

  // Recarregar resultados para atualizar botão
  const formSimulacao = document.getElementById("formSimulacao")
  if (formSimulacao) {
    const event = new Event("submit")
    formSimulacao.dispatchEvent(event)
  }
}

function avaliarBanco(banco) {
  const nota = prompt(`Avalie ${banco} de 1 a 5 estrelas:`)
  const notaNum = Number.parseInt(nota)

  if (!notaNum || notaNum < 1 || notaNum > 5) {
    alert("Nota inválida! Digite um número de 1 a 5.")
    return
  }

  const avaliacoes = JSON.parse(localStorage.getItem("financity_avaliacoes")) || {}

  if (!avaliacoes[banco]) {
    avaliacoes[banco] = { nota: 0, total: 0 }
  }

  avaliacoes[banco].nota += notaNum
  avaliacoes[banco].total += 1

  localStorage.setItem("financity_avaliacoes", JSON.stringify(avaliacoes))

  alert("Obrigado pela sua avaliação!")

  // Recarregar resultados
  const formSimulacao = document.getElementById("formSimulacao")
  if (formSimulacao) {
    const event = new Event("submit")
    formSimulacao.dispatchEvent(event)
  }
}

function salvarNoHistorico(valor, prazo, opcoes) {
  const usuario = verificarLogin()
  if (!usuario) return

  const tipo = document.getElementById("tipoFinanciamento").value
  const renda = Number.parseFloat(document.getElementById("renda").value)

  const tipos = carregarTiposFinanciamento()
  const tipoObj = tipos.find((t) => t.chave === tipo)

  const simulacao = {
    data: new Date().toISOString(),
    tipo: tipo,
    tipoNome: tipoObj ? tipoObj.nome : tipo,
    valor: valor,
    prazo: prazo,
    renda: renda,
    opcoes: opcoes,
  }

  const historico = JSON.parse(localStorage.getItem(`financity_historico_${usuario.cpf}`)) || []
  historico.unshift(simulacao)

  // Manter apenas últimas 50 simulações
  if (historico.length > 50) {
    historico.pop()
  }

  localStorage.setItem(`financity_historico_${usuario.cpf}`, JSON.stringify(historico))
}

function contratarFinanciamento(banco) {
  const usuario = verificarLogin()
  if (!usuario) return

  // Obter dados da simulação atual
  const tipo = document.getElementById("tipoFinanciamento").value
  const valor = Number.parseFloat(document.getElementById("valorDesejado").value)
  const prazo = Number.parseInt(document.getElementById("prazo").value)
  const renda = Number.parseFloat(document.getElementById("renda").value)

  const tipos = carregarTiposFinanciamento()
  const tipoObj = tipos.find((t) => t.chave === tipo)

  // Calcular parcela para salvar
  const bancos = carregarBancos()
  const bancoObj = bancos.find((b) => b.nome === banco)
  const taxa = bancoObj ? bancoObj.taxas[tipo] : 0
  const parcela = calcularParcela(valor, taxa, prazo)

  // Salvar solicitação de contato
  const solicitacao = {
    id: Date.now(),
    data: new Date().toISOString(),
    status: "pendente",
    cliente: {
      nome: usuario.nome,
      email: usuario.email,
      telefone: usuario.telefone,
      cpf: usuario.cpf,
      renda: renda,
    },
    financiamento: {
      banco: banco,
      tipo: tipoObj ? tipoObj.nome : tipo,
      valor: valor,
      prazo: prazo,
      parcela: parcela,
    },
  }

  // Salvar no localStorage
  const solicitacoes = JSON.parse(localStorage.getItem("financity_solicitacoes")) || []
  solicitacoes.unshift(solicitacao)
  localStorage.setItem("financity_solicitacoes", JSON.stringify(solicitacoes))

  const emailsBancos = JSON.parse(localStorage.getItem("financity_emails_bancos")) || []
  const emailBanco = emailsBancos.find((e) => e.banco === banco)

  if (emailBanco && emailBanco.email) {
    // Verificar se SMTP está configurado
    const smtpConfig = localStorage.getItem("financity_config_smtp")

    if (smtpConfig) {
      // Registrar como pendente para envio
      const logs = JSON.parse(localStorage.getItem("financity_logs_emails")) || []
      const log = {
        id: Date.now(),
        timestamp: new Date().toISOString(),
        solicitacaoId: solicitacao.id,
        banco: banco,
        emailDestino: emailBanco.email,
        status: "pendente",
        mensagemErro: null,
      }
      logs.unshift(log)
      localStorage.setItem("financity_logs_emails", JSON.stringify(logs))

      alert(
        `Solicitação registrada com sucesso!\n\n✅ Um email será enviado automaticamente para ${banco}.\n\nVocê será contatado em breve!`,
      )
    } else {
      alert(
        `Solicitação registrada!\n\n⚠️ SMTP não configurado. O administrador precisará configurar o envio de emails.\n\nVocê será contatado em breve!`,
      )
    }
  } else {
    alert(
      `Solicitação registrada!\n\n⚠️ Email do ${banco} não configurado. O administrador entrará em contato manualmente.\n\nVocê será contatado em breve!`,
    )
  }
}
