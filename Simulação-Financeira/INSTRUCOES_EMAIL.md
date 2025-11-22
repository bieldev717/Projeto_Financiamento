# 📧 Configuração de Envio de Emails para Bancos

Este documento explica como configurar o sistema para enviar emails REAIS para bancos quando clientes solicitarem financiamentos.

## 🚀 Passo a Passo

### 1. Configure o Servidor SMTP

No painel administrativo, vá até a seção "Configuração de Servidor de Email (SMTP)" e preencha:

- **Servidor SMTP**: Ex: `smtp.gmail.com`, `smtp.outlook.com`
- **Porta**: Geralmente `587` (TLS) ou `465` (SSL)
- **Email de Envio**: Seu email corporativo
- **Senha**: Sua senha ou senha de app

#### 📌 Para Gmail:

1. Acesse: https://myaccount.google.com/apppasswords
2. Crie uma senha de app para "Email"
3. Use essa senha de 16 dígitos no campo "Senha"

#### 📌 Para Outlook/Hotmail:

- Servidor: `smtp.office365.com` ou `smtp-mail.outlook.com`
- Porta: `587`
- Use seu email e senha normais

### 2. Configure os Emails dos Bancos

Na seção "Configuração de Emails dos Bancos":

1. Clique em "+ Adicionar Email de Banco"
2. Selecione o banco
3. Digite o email de contato comercial do banco
4. Salve

**Emails de exemplo dos bancos reais:**

- **Banco do Brasil**: atendimento@bb.com.br
- **Caixa Econômica**: sac@caixa.gov.br
- **Itaú**: relacionamento@itau.com.br
- **Santander**: atendimento@santander.com.br
- **Bradesco**: relacionamento@bradesco.com.br

> ⚠️ **IMPORTANTE**: Entre em contato com cada banco para obter o email correto do departamento comercial que recebe solicitações de parceiros.

### 3. Teste a Configuração

Execute o script Python de teste:

\`\`\`bash
python scripts/configurar_smtp.py
\`\`\`

Siga as instruções para testar se o envio está funcionando.

### 4. Envio Automático

Quando um cliente clicar em "Contratar":

1. Os dados são salvos no sistema
2. O script Python `enviar_email_banco.py` é acionado
3. Um email HTML é enviado automaticamente para o banco
4. O banco recebe todas as informações do cliente

### 5. Editando as Configurações no Script Python

Edite o arquivo `scripts/enviar_email_banco.py`:

\`\`\`python
# Configure aqui suas credenciais SMTP
SMTP_CONFIG = {
    "host": "smtp.gmail.com",
    "port": 587,
    "user": "seu-email@gmail.com",
    "pass": "sua-senha-de-app",
}

# Configure os emails dos bancos
EMAILS_BANCOS = {
    "Banco do Brasil": "email-real@bb.com.br",
    "Caixa Econômica": "email-real@caixa.gov.br",
    # ... adicione mais bancos
}
\`\`\`

## 📨 O que o Banco Recebe

O banco recebe um email HTML profissional contendo:

- Data e hora da solicitação
- Dados completos do cliente (nome, email, telefone, CPF, renda)
- Detalhes do financiamento (tipo, valor, prazo)
- Alerta para contatar o cliente rapidamente

## 🔒 Segurança

- As senhas SMTP são armazenadas no localStorage (em produção, use variáveis de ambiente)
- Use sempre senhas de app (não a senha principal do email)
- Configure TLS/SSL para conexões seguras

## ⚙️ Automação

Para automatizar completamente o processo, você pode:

1. Configurar um servidor backend Python (Flask/Django)
2. Integrar com serviços de email (SendGrid, Amazon SES, Mailgun)
3. Criar um webhook que dispara quando há novas solicitações

## 🆘 Problemas Comuns

**Erro de autenticação:**
- Verifique se está usando senha de app (Gmail)
- Verifique se o email permite acesso de apps menos seguros

**Email não chega:**
- Verifique a pasta de spam do destinatário
- Confirme se o email do banco está correto
- Teste primeiro enviando para seu próprio email

**Erro de conexão:**
- Verifique o servidor SMTP e porta
- Certifique-se que não há firewall bloqueando

## 📞 Suporte

Para mais informações, consulte a documentação oficial do seu provedor de email:
- Gmail: https://support.google.com/mail/answer/7126229
- Outlook: https://support.microsoft.com/pt-br/office
