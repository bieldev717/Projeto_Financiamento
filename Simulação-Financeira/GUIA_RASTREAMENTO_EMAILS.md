# 📧 Guia de Rastreamento de Emails para Bancos

## Como Funciona o Sistema

O FinanCity agora possui um sistema completo de rastreamento de emails enviados aos bancos. Aqui está como garantir que os emails estão sendo enviados corretamente:

## 🔍 Verificando se os Emails Foram Enviados

### 1. Painel Administrativo - Histórico de Emails

No painel administrativo, você encontrará uma nova seção chamada **"Histórico de Emails Enviados aos Bancos"** que mostra:

- ✅ **Status de cada email**: Enviado, Falha ou Pendente
- 📅 **Data e hora** do envio
- 🏦 **Banco destinatário** e email
- 📋 **ID da solicitação** vinculada
- ❌ **Mensagens de erro** (se houver falha)

### 2. Filtros Disponíveis

- **Todos**: Visualiza todos os emails
- **Enviados**: Apenas emails confirmados como enviados
- **Falhas**: Emails que falharam no envio
- **Pendentes**: Emails aguardando processamento

### 3. Status dos Emails

| Status | Ícone | Significado |
|--------|-------|-------------|
| **Enviado** | ✅ | Email foi enviado com sucesso ao banco |
| **Falha** | ❌ | Erro no envio (veja a mensagem de erro) |
| **Pendente** | ⏳ | Aguardando processamento pelo script Python |

## 🚀 Como Garantir que os Emails Sejam Enviados

### Passo 1: Configurar SMTP

1. Acesse o painel administrativo
2. Vá até "Configuração de Servidor de Email (SMTP)"
3. Configure:
   - **Servidor SMTP**: `smtp.gmail.com` (para Gmail)
   - **Porta**: `587`
   - **Email**: seu email completo
   - **Senha**: senha de app do Gmail

**⚠️ IMPORTANTE para Gmail:**
- Não use sua senha normal do Gmail
- Crie uma "Senha de App" em: https://myaccount.google.com/apppasswords
- Ative a verificação em duas etapas primeiro

### Passo 2: Configurar Emails dos Bancos

1. No painel, vá até "Configuração de Emails dos Bancos"
2. Adicione o email de contato REAL de cada banco
3. Exemplos:
   - Banco do Brasil: `relacionamento@bb.com.br`
   - Caixa: `relacionamento@caixa.gov.br`
   - Itaú: `relacionamento@itau.com.br`

### Passo 3: Processar Emails

Quando um cliente clicar em "Contratar", o sistema registra o email como **pendente**.

Para enviar os emails pendentes, execute o script Python:

\`\`\`bash
python scripts/processar_emails_pendentes.py
\`\`\`

## 📊 Logs Detalhados

O script Python fornece logs detalhados:

\`\`\`
================================================================================
PROCESSADOR DE EMAILS PENDENTES - FinanCity
================================================================================

📧 3 email(s) pendente(s) encontrado(s).

================================================================================
Processando email #1234567890 para Banco do Brasil
================================================================================
🔌 Conectando a smtp.gmail.com:587...
🔐 Autenticando como seu-email@gmail.com...
📤 Enviando para relacionamento@bb.com.br...
✅ Email enviado com SUCESSO para relacionamento@bb.com.br!

================================================================================
RESUMO DO PROCESSAMENTO
================================================================================
✅ Enviados: 3
❌ Falhas: 0
📊 Total processado: 3
\`\`\`

## ✅ Como Ter Certeza que o Banco Recebeu

### 1. Verificações no Sistema

- ✅ Status mostra "Enviado" no painel administrativo
- ✅ Sem mensagens de erro nos logs
- ✅ Confirmação no console do Python mostrando sucesso

### 2. Verificações Externas

- 📧 Verifique sua caixa de "Enviados" no email configurado
- 📞 Ligue para o banco confirmando recebimento (opcional)
- 📨 Configure cópia (CC) para você no corpo do email

### 3. Reenvio Automático

Se um email falhar:
1. O sistema marca como "Falha"
2. Você pode clicar em "🔄 Tentar Reenviar"
3. O email volta para status "Pendente"
4. Execute o script novamente

## 🔔 Como Garantir que o Banco Responderá

### O Sistema NÃO Controla:

⚠️ O sistema garante que o **EMAIL FOI ENVIADO**, mas NÃO garante que:
- O banco lerá o email imediatamente
- O banco responderá ao cliente
- O prazo de resposta do banco

### Recomendações:

1. **Configure emails oficiais dos bancos**
   - Use emails de departamentos comerciais, não genéricos
   - Exemplo: `relacionamento@banco.com` é melhor que `contato@banco.com`

2. **Acompanhamento Manual**
   - Após 48h sem resposta, ligue para o banco
   - Informe o ID da solicitação para rastreamento

3. **SLA com os Bancos**
   - Estabeleça acordos de tempo de resposta
   - Mantenha um contato comercial direto

4. **Múltiplos Canais**
   - Envie email automático
   - Tenha um telefone de contato comercial
   - Considere integração via API (futuro)

## 📥 Exportar Logs

Clique em "Exportar Logs" para salvar um arquivo .txt com:
- Histórico completo de todos os emails
- Status de cada envio
- Mensagens de erro detalhadas
- Datas e horários de processamento

## 🆘 Solução de Problemas

### Erro: "Autenticação Falhou"
- Verifique se está usando senha de app (Gmail)
- Confirme que o email e senha estão corretos
- Tente gerar nova senha de app

### Erro: "Conexão Recusada"
- Verifique suas configurações de firewall
- Confirme a porta SMTP (587 para TLS)
- Tente porta 465 (SSL) se 587 não funcionar

### Email Marcado como Enviado mas Banco Não Recebeu
- Verifique a caixa de spam do banco
- Confirme se o email do banco está correto
- Verifique os logs do servidor SMTP

## 📞 Suporte

Para problemas técnicos, verifique:
1. Logs do painel administrativo
2. Console do script Python
3. Configurações SMTP
4. Arquivo de logs exportado

---

**🔐 Segurança**: Nunca compartilhe suas credenciais SMTP. Use senhas de app quando possível.
