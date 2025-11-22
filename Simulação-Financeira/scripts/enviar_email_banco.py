"""
Script para enviar emails REAIS para bancos quando clientes solicitarem financiamento.
Usa SMTP para envio automático de notificações.

IMPORTANTE: Configure as variáveis de ambiente ou edite as configurações SMTP abaixo.
"""

import smtplib
import json
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from datetime import datetime


# Configurações SMTP (pegue do localStorage ou configure aqui)
SMTP_CONFIG = {
    "host": "smtp.gmail.com",  # Altere para seu servidor SMTP
    "port": 587,
    "user": "seu-email@gmail.com",  # Seu email
    "pass": "sua-senha-de-app",  # Senha do email ou senha de app
}

# Mapeamento de bancos reais para emails de contato
# Configure os emails reais dos bancos aqui
EMAILS_BANCOS = {
    "Banco do Brasil": "atendimento@bb.com.br",
    "Caixa Econômica": "sac@caixa.gov.br",
    "Itaú": "relacionamento@itau.com.br",
    "Santander": "atendimento@santander.com.br",
    "Bradesco": "relacionamento@bradesco.com.br",
}


def criar_email_notificacao(solicitacao):
    """Cria o conteúdo HTML do email para o banco"""

    data = datetime.fromisoformat(solicitacao["data"].replace("Z", "+00:00"))
    data_formatada = data.strftime("%d/%m/%Y às %H:%M")

    html = f"""
    <!DOCTYPE html>
    <html>
    <head>
        <style>
            body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
            .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
            .header {{ background: #007bff; color: white; padding: 20px; text-align: center; border-radius: 5px; }}
            .content {{ background: #f8f9fa; padding: 20px; margin: 20px 0; border-radius: 5px; }}
            .info-box {{ background: white; padding: 15px; margin: 10px 0; border-left: 4px solid #007bff; }}
            .footer {{ text-align: center; color: #666; font-size: 12px; margin-top: 20px; }}
            strong {{ color: #007bff; }}
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>🏦 Nova Solicitação de Financiamento</h1>
                <p>FinanCity - Plataforma de Financiamentos</p>
            </div>
            
            <div class="content">
                <p><strong>Data da Solicitação:</strong> {data_formatada}</p>
                
                <div class="info-box">
                    <h3>📋 Dados do Cliente</h3>
                    <p><strong>Nome:</strong> {solicitacao['cliente']['nome']}</p>
                    <p><strong>Email:</strong> {solicitacao['cliente']['email']}</p>
                    <p><strong>Telefone:</strong> {solicitacao['cliente']['telefone']}</p>
                    <p><strong>CPF:</strong> {solicitacao['cliente']['cpf']}</p>
                    <p><strong>Renda Mensal:</strong> R$ {solicitacao['cliente']['renda']:,.2f}</p>
                </div>
                
                <div class="info-box">
                    <h3>💰 Dados do Financiamento Solicitado</h3>
                    <p><strong>Tipo:</strong> {solicitacao['financiamento']['tipo']}</p>
                    <p><strong>Valor Solicitado:</strong> R$ {solicitacao['financiamento']['valor']:,.2f}</p>
                    <p><strong>Prazo Desejado:</strong> {solicitacao['financiamento']['prazo']} meses</p>
                </div>
                
                <div style="background: #fff3cd; padding: 15px; margin: 20px 0; border-radius: 5px; border-left: 4px solid #ffc107;">
                    <p><strong>⚠️ AÇÃO NECESSÁRIA:</strong></p>
                    <p>Por favor, entre em contato com o cliente o mais breve possível através do email ou telefone fornecido acima.</p>
                </div>
            </div>
            
            <div class="footer">
                <p>Esta é uma notificação automática da plataforma FinanCity.</p>
                <p>Não responda este email. Para dúvidas, entre em contato conosco.</p>
            </div>
        </div>
    </body>
    </html>
    """

    return html


def enviar_email(destinatario, assunto, corpo_html):
    """Envia email via SMTP"""

    try:
        # Criar mensagem
        msg = MIMEMultipart("alternative")
        msg["From"] = SMTP_CONFIG["user"]
        msg["To"] = destinatario
        msg["Subject"] = assunto

        # Anexar corpo HTML
        parte_html = MIMEText(corpo_html, "html", "utf-8")
        msg.attach(parte_html)

        # Conectar ao servidor SMTP
        print(f"Conectando ao servidor SMTP {SMTP_CONFIG['host']}:{SMTP_CONFIG['port']}...")
        server = smtplib.SMTP(SMTP_CONFIG["host"], SMTP_CONFIG["port"])
        server.starttls()

        # Login
        print("Fazendo login...")
        server.login(SMTP_CONFIG["user"], SMTP_CONFIG["pass"])

        # Enviar email
        print(f"Enviando email para {destinatario}...")
        server.send_message(msg)

        # Encerrar conexão
        server.quit()

        print(f"✅ Email enviado com sucesso para {destinatario}!")
        return True

    except Exception as e:
        print(f"❌ Erro ao enviar email: {str(e)}")
        return False


def processar_solicitacao(solicitacao):
    """Processa uma solicitação e envia email para o banco"""

    banco_nome = solicitacao["financiamento"]["banco"]

    # Buscar email do banco
    email_banco = EMAILS_BANCOS.get(banco_nome)

    if not email_banco:
        print(f"⚠️ Email não configurado para o banco: {banco_nome}")
        print("Configure o email no painel administrativo primeiro.")
        return False

    # Criar email
    assunto = f"Nova Solicitação de {solicitacao['financiamento']['tipo']} - FinanCity"
    corpo = criar_email_notificacao(solicitacao)

    # Enviar email
    sucesso = enviar_email(email_banco, assunto, corpo)

    return sucesso


# Exemplo de uso
if __name__ == "__main__":
    print("=" * 70)
    print("SISTEMA DE ENVIO DE EMAILS PARA BANCOS - FinanCity")
    print("=" * 70)
    print()

    # Exemplo de solicitação (em produção, você leria do localStorage ou banco de dados)
    solicitacao_exemplo = {
        "id": 1234567890,
        "data": "2025-01-15T10:30:00.000Z",
        "status": "pendente",
        "cliente": {
            "nome": "João Silva Santos",
            "email": "joao.silva@email.com",
            "telefone": "(11) 98765-4321",
            "cpf": "123.456.789-00",
            "renda": 5000.00,
        },
        "financiamento": {
            "banco": "Banco do Brasil",
            "tipo": "Crédito Pessoal",
            "valor": 50000.00,
            "prazo": 48,
        },
    }

    print("📧 Processando solicitação e enviando email para o banco...")
    print()

    sucesso = processar_solicitacao(solicitacao_exemplo)

    if sucesso:
        print()
        print("=" * 70)
        print("✅ PROCESSO CONCLUÍDO COM SUCESSO!")
        print("=" * 70)
    else:
        print()
        print("=" * 70)
        print("❌ ERRO NO PROCESSO")
        print("=" * 70)
