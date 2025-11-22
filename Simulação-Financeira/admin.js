const STORAGE_KEY = "financity_bancos"
const TIPOS_KEY = "financity_tipos_financiamento"
const CONFIG_RENDA_KEY = "financity_config_renda"
const ADMIN_USER = "gerente"
const ADMIN_PASS = "admin123"
const EMAILS_BANCOS_KEY = "financity_emails_bancos"
const CONFIG_SMTP_KEY = "financity_config_smtp"
const LOGS_EMAIL_KEY = "financity_logs_emails"

let bancos = []
let tiposFinanciamento = []
let bancoEditando = null
let filtroAtual = "todas"
let emailsBancos = []
let filtroEmailAtual = "todos"

function inicializarTipos() {
  const tiposExistentes = localStorage.getItem(TIPOS_KEY)
  if (!tiposExistentes) {
    const tiposPadrao = [
      { chave: "pessoal", nome: "Crédito Pessoal", rendaMinima: 0 },
      { chave: "veiculo", nome: "Financiamento de Veículo", rendaMinima: 0 },
      { chave: "imovel", nome: "Financiamento Imobiliário", rendaMinima: 0 },
      { chave: "reforma", nome: "Reforma e Construção", rendaMinima: 0 },
    ]
    localStorage.setItem(TIPOS_KEY, JSON.stringify(tiposPadrao))
  }
}

function carregarTipos() {
  const dados = localStorage.getItem(TIPOS_KEY)
  return dados ? JSON.parse(dados) : []
}

window.addEventListener("load", () => {
  inicializarTipos()
  // Sistema sempre mostra tela de login ao carregar a página
})

document.getElementById("formLogin").addEventListener("submit", (e) => {
  e.preventDefault()

  const usuario = document.getElementById("usuario").value
  const senha = document.getElementById("senha").value

  if (usuario === ADMIN_USER && senha === ADMIN_PASS) {
    mostrarPainel()
  } else {
    const erro = document.getElementById("loginErro")
    erro.textContent = "Usuário ou senha inválidos!"
    erro.style.display = "block"
  }
})

document.getElementById("btnLogout").addEventListener("click", (e) => {
  e.preventDefault()
  window.location.href = "index.html"
})

function mostrarPainel() {
  document.getElementById("loginSection").style.display = "none"
  document.getElementById("adminPanel").style.display = "block"
  tiposFinanciamento = carregarTipos()
  carregarTabelaTipos()
  carregarTabelaBancos()
  carregarEstatisticas()
  carregarEmailsBancos()
  carregarConfigSMTP()
  carregarLogsEmails()
}

function carregarEstatisticas() {
  const usuarios = JSON.parse(localStorage.getItem("financity_usuarios")) || []
  document.getElementById("totalUsuarios").textContent = usuarios.length

  let totalSimulacoes = 0
  const bancoCount = {}

  usuarios.forEach((usuario) => {
    const historico = JSON.parse(localStorage.getItem(`financity_historico_${usuario.cpf}`)) || []
    totalSimulacoes += historico.length

    historico.forEach((sim) => {
      sim.opcoes.forEach((opcao) => {
        bancoCount[opcao.banco] = (bancoCount[opcao.banco] || 0) + 1
      })
    })
  })

  document.getElementById("totalSimulacoes").textContent = totalSimulacoes

  const bancoMaisProcurado =
    Object.keys(bancoCount).length > 0
      ? Object.keys(bancoCount).reduce((a, b) => (bancoCount[a] > bancoCount[b] ? a : b))
      : "-"

  document.getElementById("bancoMaisProcurado").textContent = bancoMaisProcurado

  const solicitacoes = JSON.parse(localStorage.getItem("financity_solicitacoes")) || []
  const pendentes = solicitacoes.filter((s) => s.status === "pendente").length
  document.getElementById("totalSolicitacoes").textContent = pendentes

  carregarSolicitacoes(filtroAtual)
}

function carregarSolicitacoes(filtro = "todas") {
  const solicitacoes = JSON.parse(localStorage.getItem("financity_solicitacoes")) || []
  const lista = document.getElementById("listaSolicitacoes")

  let solicitacoesFiltradas = solicitacoes
  if (filtro !== "todas") {
    solicitacoesFiltradas = solicitacoes.filter((s) => s.status === filtro)
  }

  if (solicitacoesFiltradas.length === 0) {
    lista.innerHTML = '<p style="text-align: center; color: #999; padding: 2rem;">Nenhuma solicitação encontrada.</p>'
    return
  }

  lista.innerHTML = ""

  solicitacoesFiltradas.forEach((solicitacao) => {
    const data = new Date(solicitacao.data)
    const dataFormatada = data.toLocaleDateString("pt-BR") + " às " + data.toLocaleTimeString("pt-BR")

    const statusColors = {
      pendente: "#ffc107",
      contatado: "#17a2b8",
      concluido: "#28a745",
    }

    const statusTextos = {
      pendente: "Pendente",
      contatado: "Cliente Contatado",
      concluido: "Concluído",
    }

    const div = document.createElement("div")
    div.style.cssText =
      "background: #f8f9fa; padding: 1.5rem; border-radius: 8px; margin-bottom: 1rem; border-left: 4px solid " +
      statusColors[solicitacao.status]

    div.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 1rem;">
        <div>
          <h4 style="margin: 0 0 0.5rem 0; color: #333;">${solicitacao.cliente.nome}</h4>
          <span style="background: ${statusColors[solicitacao.status]}; color: white; padding: 0.3rem 0.8rem; border-radius: 20px; font-size: 0.85rem;">
            ${statusTextos[solicitacao.status]}
          </span>
        </div>
        <small style="color: #666;">${dataFormatada}</small>
      </div>

      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem; margin-bottom: 1rem;">
        <div>
          <strong style="color: #666; font-size: 0.9rem;">Email:</strong>
          <p style="margin: 0.3rem 0 0 0;">${solicitacao.cliente.email}</p>
        </div>
        <div>
          <strong style="color: #666; font-size: 0.9rem;">Telefone:</strong>
          <p style="margin: 0.3rem 0 0 0;">${solicitacao.cliente.telefone}</p>
        </div>
        <div>
          <strong style="color: #666; font-size: 0.9rem;">CPF:</strong>
          <p style="margin: 0.3rem 0 0 0;">${solicitacao.cliente.cpf}</p>
        </div>
        <div>
          <strong style="color: #666; font-size: 0.9rem;">Renda:</strong>
          <p style="margin: 0.3rem 0 0 0;">R$ ${solicitacao.cliente.renda.toFixed(2)}</p>
        </div>
      </div>

      <div style="background: white; padding: 1rem; border-radius: 5px; margin-bottom: 1rem;">
        <strong style="color: #007bff;">Detalhes do Financiamento:</strong>
        <p style="margin: 0.5rem 0 0 0;">
          <strong>Banco:</strong> ${solicitacao.financiamento.banco}<br>
          <strong>Tipo:</strong> ${solicitacao.financiamento.tipo}<br>
          <strong>Valor:</strong> R$ ${solicitacao.financiamento.valor.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}<br>
          <strong>Prazo:</strong> ${solicitacao.financiamento.prazo} meses
        </p>
      </div>

      <div style="display: flex; gap: 0.5rem;">
        ${
          solicitacao.status === "pendente"
            ? `<button onclick="alterarStatus(${solicitacao.id}, 'contatado')" class="btn-primary" style="padding: 0.5rem 1rem;">Marcar como Contatado</button>`
            : ""
        }
        ${
          solicitacao.status === "contatado"
            ? `<button onclick="alterarStatus(${solicitacao.id}, 'concluido')" class="btn-primary" style="padding: 0.5rem 1rem; background: #28a745;">Marcar como Concluído</button>`
            : ""
        }
        <button onclick="exportarSolicitacao(${solicitacao.id})" class="btn-secondary" style="padding: 0.5rem 1rem;">Exportar Dados</button>
        <button onclick="excluirSolicitacao(${solicitacao.id})" class="btn-excluir" style="padding: 0.5rem 1rem;">Excluir</button>
      </div>
    `

    lista.appendChild(div)
  })
}

function filtrarSolicitacoes(filtro) {
  filtroAtual = filtro
  carregarSolicitacoes(filtro)
}

function alterarStatus(id, novoStatus) {
  const solicitacoes = JSON.parse(localStorage.getItem("financity_solicitacoes")) || []
  const solicitacao = solicitacoes.find((s) => s.id === id)

  if (solicitacao) {
    solicitacao.status = novoStatus
    localStorage.setItem("financity_solicitacoes", JSON.stringify(solicitacoes))
    carregarEstatisticas()
    carregarSolicitacoes(filtroAtual)
  }
}

function excluirSolicitacao(id) {
  if (confirm("Tem certeza que deseja excluir esta solicitação?")) {
    let solicitacoes = JSON.parse(localStorage.getItem("financity_solicitacoes")) || []
    solicitacoes = solicitacoes.filter((s) => s.id !== id)
    localStorage.setItem("financity_solicitacoes", JSON.stringify(solicitacoes))
    carregarEstatisticas()
    carregarSolicitacoes(filtroAtual)
    alert("Solicitação excluída com sucesso!")
  }
}

function exportarSolicitacao(id) {
  const solicitacoes = JSON.parse(localStorage.getItem("financity_solicitacoes")) || []
  const solicitacao = solicitacoes.find((s) => s.id === id)

  if (!solicitacao) return

  const texto = `
SOLICITAÇÃO DE FINANCIAMENTO - FinanCity
========================================

DATA: ${new Date(solicitacao.data).toLocaleString("pt-BR")}
STATUS: ${solicitacao.status.toUpperCase()}

DADOS DO CLIENTE:
-----------------
Nome: ${solicitacao.cliente.nome}
Email: ${solicitacao.cliente.email}
Telefone: ${solicitacao.cliente.telefone}
CPF: ${solicitacao.cliente.cpf}
Renda Mensal: R$ ${solicitacao.cliente.renda.toFixed(2)}

DADOS DO FINANCIAMENTO:
-----------------------
Instituição: ${solicitacao.financiamento.banco}
Tipo: ${solicitacao.financiamento.tipo}
Valor Solicitado: R$ ${solicitacao.financiamento.valor.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
Prazo: ${solicitacao.financiamento.prazo} meses

========================================
  `

  const blob = new Blob([texto], { type: "text/plain" })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = `solicitacao_${solicitacao.id}.txt`
  a.click()
  URL.revokeObjectURL(url)

  alert("Dados exportados com sucesso!")
}

function carregarTabelaTipos() {
  const tbody = document.getElementById("tabelaTipos")
  tbody.innerHTML = ""

  tiposFinanciamento.forEach((tipo) => {
    const tr = document.createElement("tr")
    tr.style.borderBottom = "1px solid #ddd"
    tr.innerHTML = `
      <td style="padding: 1rem;">${tipo.nome}</td>
      <td style="padding: 1rem;"><code>${tipo.chave}</code></td>
      <td style="padding: 1rem;">R$ ${tipo.rendaMinima.toFixed(2)}</td>
      <td style="padding: 1rem;">
        <button class="btn-editar" onclick="editarTipo('${tipo.chave}')">Editar</button>
        <button class="btn-excluir" onclick="excluirTipo('${tipo.chave}')">Excluir</button>
      </td>
    `
    tbody.appendChild(tr)
  })
}

document.getElementById("btnNovoTipo").addEventListener("click", () => {
  document.getElementById("formTipo").reset()
  document.getElementById("formNovoTipo").style.display = "block"
  document.querySelector("#formNovoTipo h3").textContent = "Novo Tipo de Financiamento"
})

document.getElementById("btnCancelarTipo").addEventListener("click", () => {
  document.getElementById("formNovoTipo").style.display = "none"
  document.getElementById("formTipo").reset()
})

document.getElementById("formTipo").addEventListener("submit", (e) => {
  e.preventDefault()

  const chave = document.getElementById("chaveTipo").value.toLowerCase()
  const nome = document.getElementById("nomeExibicao").value
  const rendaMinima = Number.parseFloat(document.getElementById("rendaMinimaTipo").value)

  const jaExiste = tiposFinanciamento.some((t) => t.chave === chave)
  if (jaExiste) {
    alert("Já existe um tipo com essa chave interna!")
    return
  }

  const novoTipo = { chave, nome, rendaMinima }
  tiposFinanciamento.push(novoTipo)
  localStorage.setItem(TIPOS_KEY, JSON.stringify(tiposFinanciamento))

  bancos.forEach((banco) => {
    if (!banco.taxas[chave]) {
      banco.taxas[chave] = 0
    }
  })
  localStorage.setItem(STORAGE_KEY, JSON.stringify(bancos))

  document.getElementById("formNovoTipo").style.display = "none"
  document.getElementById("formTipo").reset()

  carregarTabelaTipos()
  carregarTabelaBancos()
  alert("Tipo de financiamento adicionado com sucesso!")
})

function editarTipo(chave) {
  const tipo = tiposFinanciamento.find((t) => t.chave === chave)
  if (!tipo) return

  const novaRendaMinima = prompt(
    `Editar renda mínima para "${tipo.nome}":\n\nRenda mínima atual: R$ ${tipo.rendaMinima.toFixed(2)}\n\nDigite o novo valor:`,
    tipo.rendaMinima,
  )

  if (novaRendaMinima !== null) {
    const valor = Number.parseFloat(novaRendaMinima)
    if (!isNaN(valor) && valor >= 0) {
      tipo.rendaMinima = valor
      localStorage.setItem(TIPOS_KEY, JSON.stringify(tiposFinanciamento))
      carregarTabelaTipos()
      alert("Renda mínima atualizada com sucesso!")
    } else {
      alert("Valor inválido!")
    }
  }
}

function excluirTipo(chave) {
  if (tiposFinanciamento.length === 1) {
    alert("Não é possível excluir o único tipo de financiamento!")
    return
  }

  if (
    confirm(
      `Tem certeza que deseja excluir este tipo de financiamento?\n\nIsto também removerá as taxas deste tipo de todas as instituições.`,
    )
  ) {
    tiposFinanciamento = tiposFinanciamento.filter((t) => t.chave !== chave)
    localStorage.setItem(TIPOS_KEY, JSON.stringify(tiposFinanciamento))

    bancos.forEach((banco) => {
      delete banco.taxas[chave]
    })
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bancos))

    carregarTabelaTipos()
    carregarTabelaBancos()
    alert("Tipo de financiamento excluído com sucesso!")
  }
}

function carregarTabelaBancos() {
  const dados = localStorage.getItem(STORAGE_KEY)
  bancos = dados ? JSON.parse(dados) : []

  const thead = document.getElementById("tabelaBancosHeader")
  let headerHTML = "<tr><th>Instituição</th>"
  tiposFinanciamento.forEach((tipo) => {
    headerHTML += `<th>${tipo.nome}</th>`
  })
  headerHTML += "<th>Ações</th></tr>"
  thead.innerHTML = headerHTML

  const tbody = document.getElementById("corpoTabela")
  tbody.innerHTML = ""

  bancos.forEach((banco) => {
    const tr = document.createElement("tr")
    let rowHTML = `<td><strong>${banco.nome}</strong></td>`

    tiposFinanciamento.forEach((tipo) => {
      const taxa = banco.taxas[tipo.chave] || 0
      rowHTML += `<td>${taxa.toFixed(2)}%</td>`
    })

    rowHTML += `
      <td>
        <button class="btn-editar" onclick="editarBanco(${banco.id})">Editar</button>
        <button class="btn-excluir" onclick="excluirBanco(${banco.id})">Excluir</button>
      </td>
    `
    tr.innerHTML = rowHTML
    tbody.appendChild(tr)
  })
}

document.getElementById("btnNovaBanco").addEventListener("click", () => {
  bancoEditando = null
  document.getElementById("formBanco").reset()
  gerarCamposTaxas()
  document.getElementById("formNovoItem").style.display = "block"
  document.querySelector("#formNovoItem h3").textContent = "Nova Instituição Financeira"
})

document.getElementById("btnCancelar").addEventListener("click", () => {
  document.getElementById("formNovoItem").style.display = "none"
  document.getElementById("formBanco").reset()
  bancoEditando = null
})

document.getElementById("formBanco").addEventListener("submit", (e) => {
  e.preventDefault()

  const taxas = {}
  tiposFinanciamento.forEach((tipo) => {
    const input = document.getElementById(`taxa_${tipo.chave}`)
    taxas[tipo.chave] = Number.parseFloat(input.value)
  })

  const banco = {
    id: bancoEditando ? bancoEditando : Date.now(),
    nome: document.getElementById("nomeBanco").value,
    taxas: taxas,
  }

  if (bancoEditando) {
    const index = bancos.findIndex((b) => b.id === bancoEditando)
    bancos[index] = banco
  } else {
    bancos.push(banco)
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(bancos))

  document.getElementById("formNovoItem").style.display = "none"
  document.getElementById("formBanco").reset()
  bancoEditando = null

  carregarTabelaBancos()
  alert("Instituição salva com sucesso!")
})

function editarBanco(id) {
  const banco = bancos.find((b) => b.id === id)

  if (banco) {
    bancoEditando = id
    document.getElementById("nomeBanco").value = banco.nome
    gerarCamposTaxas(banco)

    document.getElementById("formNovoItem").style.display = "block"
    document.querySelector("#formNovoItem h3").textContent = "Editar Instituição Financeira"
  }
}

function excluirBanco(id) {
  if (confirm("Tem certeza que deseja excluir esta instituição?")) {
    bancos = bancos.filter((b) => b.id !== id)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bancos))
    carregarTabelaBancos()
    alert("Instituição excluída com sucesso!")
  }
}

function carregarConfiguracoesRenda() {
  const config = localStorage.getItem(CONFIG_RENDA_KEY)
  const rendas = config
    ? JSON.parse(config)
    : {
        pessoal: 0,
        veiculo: 0,
        imovel: 0,
        reforma: 0,
      }

  document.getElementById("rendaPessoal").value = rendas.pessoal
  document.getElementById("rendaVeiculo").value = rendas.veiculo
  document.getElementById("rendaImovel").value = rendas.imovel
  document.getElementById("rendaReforma").value = rendas.reforma
}

document.getElementById("formRendaMinima").addEventListener("submit", (e) => {
  e.preventDefault()

  const config = {
    pessoal: Number.parseFloat(document.getElementById("rendaPessoal").value),
    veiculo: Number.parseFloat(document.getElementById("rendaVeiculo").value),
    imovel: Number.parseFloat(document.getElementById("rendaImovel").value),
    reforma: Number.parseFloat(document.getElementById("rendaReforma").value),
  }

  localStorage.setItem(CONFIG_RENDA_KEY, JSON.stringify(config))
  alert("Configurações de renda mínima salvas com sucesso!")
})

function gerarCamposTaxas(banco = null) {
  const container = document.getElementById("taxasContainer")
  container.innerHTML = ""

  tiposFinanciamento.forEach((tipo) => {
    const valor = banco ? banco.taxas[tipo.chave] || 0 : 0
    const div = document.createElement("div")
    div.className = "form-group"
    div.innerHTML = `
      <label for="taxa_${tipo.chave}">Taxa ${tipo.nome} (% ao mês):</label>
      <input type="number" id="taxa_${tipo.chave}" step="0.01" min="0" value="${valor}" required>
    `
    container.appendChild(div)
  })
}

function carregarEmailsBancos() {
  const dados = localStorage.getItem(EMAILS_BANCOS_KEY)
  emailsBancos = dados ? JSON.parse(dados) : []

  const tbody = document.getElementById("tabelaEmailsBancos")
  tbody.innerHTML = ""

  if (emailsBancos.length === 0) {
    tbody.innerHTML =
      '<tr><td colspan="3" style="padding: 2rem; text-align: center; color: #999;">Nenhum email configurado</td></tr>'
    return
  }

  emailsBancos.forEach((item) => {
    const tr = document.createElement("tr")
    tr.style.borderBottom = "1px solid #ddd"
    tr.innerHTML = `
      <td style="padding: 1rem;"><strong>${item.banco}</strong></td>
      <td style="padding: 1rem;">${item.email}</td>
      <td style="padding: 1rem;">
        <button class="btn-editar" onclick="editarEmailBanco('${item.banco}')">Editar</button>
        <button class="btn-excluir" onclick="excluirEmailBanco('${item.banco}')">Excluir</button>
      </td>
    `
    tbody.appendChild(tr)
  })

  // Atualizar select do formulário
  const select = document.getElementById("bancoEmailSelect")
  select.innerHTML = '<option value="">Selecione...</option>'
  bancos.forEach((banco) => {
    const jaConfigourado = emailsBancos.some((e) => e.banco === banco.nome)
    if (!jaConfigourado) {
      const option = document.createElement("option")
      option.value = banco.nome
      option.textContent = banco.nome
      select.appendChild(option)
    }
  })
}

document.getElementById("btnNovoEmailBanco").addEventListener("click", () => {
  document.getElementById("formEmailBanco").reset()
  document.getElementById("formNovoEmailBanco").style.display = "block"
  carregarEmailsBancos() // Atualiza o select
})

document.getElementById("btnCancelarEmailBanco").addEventListener("click", () => {
  document.getElementById("formNovoEmailBanco").style.display = "none"
})

document.getElementById("formEmailBanco").addEventListener("submit", (e) => {
  e.preventDefault()

  const banco = document.getElementById("bancoEmailSelect").value
  const email = document.getElementById("emailBanco").value

  if (!banco) {
    alert("Selecione um banco!")
    return
  }

  emailsBancos.push({ banco, email })
  localStorage.setItem(EMAILS_BANCOS_KEY, JSON.stringify(emailsBancos))

  document.getElementById("formNovoEmailBanco").style.display = "none"
  carregarEmailsBancos()
  alert("Email do banco configurado com sucesso!")
})

function editarEmailBanco(nomeBanco) {
  const item = emailsBancos.find((e) => e.banco === nomeBanco)
  if (!item) return

  const novoEmail = prompt(
    `Editar email do ${nomeBanco}:\n\nEmail atual: ${item.email}\n\nDigite o novo email:`,
    item.email,
  )

  if (novoEmail !== null && novoEmail.includes("@")) {
    item.email = novoEmail
    localStorage.setItem(EMAILS_BANCOS_KEY, JSON.stringify(emailsBancos))
    carregarEmailsBancos()
    alert("Email atualizado com sucesso!")
  } else if (novoEmail !== null) {
    alert("Email inválido!")
  }
}

function excluirEmailBanco(nomeBanco) {
  if (confirm(`Tem certeza que deseja excluir o email do ${nomeBanco}?`)) {
    emailsBancos = emailsBancos.filter((e) => e.banco !== nomeBanco)
    localStorage.setItem(EMAILS_BANCOS_KEY, JSON.stringify(emailsBancos))
    carregarEmailsBancos()
    alert("Email excluído com sucesso!")
  }
}

function carregarConfigSMTP() {
  const config = localStorage.getItem(CONFIG_SMTP_KEY)
  if (config) {
    const dados = JSON.parse(config)
    document.getElementById("smtpHost").value = dados.host || ""
    document.getElementById("smtpPort").value = dados.port || 587
    document.getElementById("smtpUser").value = dados.user || ""
    document.getElementById("smtpPass").value = dados.pass || ""
  }
}

document.getElementById("formSMTP").addEventListener("submit", (e) => {
  e.preventDefault()

  const config = {
    host: document.getElementById("smtpHost").value,
    port: Number.parseInt(document.getElementById("smtpPort").value),
    user: document.getElementById("smtpUser").value,
    pass: document.getElementById("smtpPass").value,
  }

  localStorage.setItem(CONFIG_SMTP_KEY, JSON.stringify(config))
  alert("Configurações SMTP salvas com sucesso!")
})

document.getElementById("btnTestarSMTP").addEventListener("click", () => {
  const config = localStorage.getItem(CONFIG_SMTP_KEY)
  if (!config) {
    alert("Configure o SMTP primeiro!")
    return
  }

  alert(
    "Teste de email iniciado!\n\nVerifique o console do navegador e execute o script Python 'enviar_email_teste.py' com as configurações salvas.",
  )
  console.log("Configurações SMTP:", JSON.parse(config))
})

function registrarEnvioEmail(solicitacaoId, banco, emailDestino, status, mensagemErro = null) {
  const logs = JSON.parse(localStorage.getItem(LOGS_EMAIL_KEY)) || []

  const log = {
    id: Date.now(),
    timestamp: new Date().toISOString(),
    solicitacaoId: solicitacaoId,
    banco: banco,
    emailDestino: emailDestino,
    status: status, // 'enviado', 'falha', 'pendente'
    mensagemErro: mensagemErro,
  }

  logs.unshift(log) // Adiciona no início (mais recente primeiro)
  localStorage.setItem(LOGS_EMAIL_KEY, JSON.stringify(logs))

  return log
}

function carregarLogsEmails(filtro = "todos") {
  const logs = JSON.parse(localStorage.getItem(LOGS_EMAIL_KEY)) || []
  const lista = document.getElementById("listaEmailsEnviados")

  let logsFiltrados = logs
  if (filtro !== "todos") {
    logsFiltrados = logs.filter((log) => log.status === filtro)
  }

  if (logsFiltrados.length === 0) {
    lista.innerHTML = '<p style="text-align: center; color: #999; padding: 2rem;">Nenhum email registrado.</p>'
    return
  }

  lista.innerHTML = ""

  logsFiltrados.forEach((log) => {
    const data = new Date(log.timestamp)
    const dataFormatada = data.toLocaleDateString("pt-BR") + " às " + data.toLocaleTimeString("pt-BR")

    const statusColors = {
      enviado: "#28a745",
      falha: "#dc3545",
      pendente: "#ffc107",
    }

    const statusIcons = {
      enviado: "✅",
      falha: "❌",
      pendente: "⏳",
    }

    const statusTextos = {
      enviado: "Enviado com Sucesso",
      falha: "Falha no Envio",
      pendente: "Aguardando Envio",
    }

    const div = document.createElement("div")
    div.style.cssText =
      "background: #f8f9fa; padding: 1.5rem; border-radius: 8px; margin-bottom: 1rem; border-left: 4px solid " +
      statusColors[log.status]

    div.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 1rem;">
        <div>
          <h4 style="margin: 0 0 0.5rem 0; color: #333;">${statusIcons[log.status]} ${log.banco}</h4>
          <span style="background: ${statusColors[log.status]}; color: white; padding: 0.3rem 0.8rem; border-radius: 20px; font-size: 0.85rem;">
            ${statusTextos[log.status]}
          </span>
        </div>
        <small style="color: #666;">${dataFormatada}</small>
      </div>
      
      <div style="background: white; padding: 1rem; border-radius: 5px;">
        <p style="margin: 0.3rem 0;"><strong>Email Destino:</strong> ${log.emailDestino}</p>
        <p style="margin: 0.3rem 0;"><strong>ID da Solicitação:</strong> #${log.solicitacaoId}</p>
        ${log.mensagemErro ? `<p style="margin: 0.3rem 0; color: #dc3545;"><strong>Erro:</strong> ${log.mensagemErro}</p>` : ""}
      </div>
      
      ${
        log.status === "falha"
          ? `
        <button onclick="reenviarEmail(${log.id})" class="btn-primary" style="margin-top: 1rem; padding: 0.5rem 1rem;">
          🔄 Tentar Reenviar
        </button>
      `
          : ""
      }
    `

    lista.appendChild(div)
  })
}

function filtrarEmails(filtro) {
  filtroEmailAtual = filtro
  carregarLogsEmails(filtro)
}

function reenviarEmail(logId) {
  const logs = JSON.parse(localStorage.getItem(LOGS_EMAIL_KEY)) || []
  const log = logs.find((l) => l.id === logId)

  if (!log) {
    alert("Log não encontrado!")
    return
  }

  const solicitacoes = JSON.parse(localStorage.getItem("financity_solicitacoes")) || []
  const solicitacao = solicitacoes.find((s) => s.id === log.solicitacaoId)

  if (!solicitacao) {
    alert("Solicitação não encontrada!")
    return
  }

  // Simular reenvio
  if (
    confirm(`Deseja reenviar o email para ${log.banco}?\n\nCertifique-se de que as configurações SMTP estão corretas.`)
  ) {
    // Atualizar status para pendente
    log.status = "pendente"
    log.mensagemErro = null
    const index = logs.findIndex((l) => l.id === logId)
    logs[index] = log
    localStorage.setItem(LOGS_EMAIL_KEY, JSON.stringify(logs))

    alert("Email marcado para reenvio. Execute o script Python para processar os emails pendentes.")
    carregarLogsEmails(filtroEmailAtual)
  }
}

function exportarLogsEmails() {
  const logs = JSON.parse(localStorage.getItem(LOGS_EMAIL_KEY)) || []

  if (logs.length === 0) {
    alert("Nenhum log para exportar!")
    return
  }

  let texto = "HISTÓRICO DE EMAILS ENVIADOS - FinanCity\n"
  texto += "=".repeat(80) + "\n\n"

  logs.forEach((log) => {
    const data = new Date(log.timestamp).toLocaleString("pt-BR")
    texto += `Data/Hora: ${data}\n`
    texto += `Banco: ${log.banco}\n`
    texto += `Email: ${log.emailDestino}\n`
    texto += `Status: ${log.status.toUpperCase()}\n`
    texto += `ID Solicitação: #${log.solicitacaoId}\n`
    if (log.mensagemErro) {
      texto += `Erro: ${log.mensagemErro}\n`
    }
    texto += "-".repeat(80) + "\n\n"
  })

  const blob = new Blob([texto], { type: "text/plain;charset=utf-8" })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = `logs_emails_${Date.now()}.txt`
  a.click()
  URL.revokeObjectURL(url)

  alert("Logs exportados com sucesso!")
}
