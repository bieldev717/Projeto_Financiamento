"""
Script para processar todos os emails pendentes e enviá-los aos bancos.
Este script deve ser executado periodicamente (via cron job ou manualmente).

INSTRUÇÕES:
1. Configure as credenciais SMTP no painel administrativo
2. Execute este script para processar os emails pendentes
3. Os logs serão atualizados automaticamente
"""

import smtplib
import json
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from datetime import datetime
import os

def carregar_dados_localstorage():
    """
    Em produção, você precisaria de um backend real para acessar o localStorage.
    Este é um exemplo de como os dados seriam estruturados.
    """
    # Simulação - em produção, você pegaria isso de um banco de dados ou API
    return {
        'smtp_config': {
            'host': 'smtp.gmail.com',
            'port': 587,
            'user': 'seu-email@gmail.com',
            'pass': 'sua-senha-de-app'
        },
        'logs_emails': [],
        'solicitacoes': [],
        'emails_bancos': []
    }

def criar_email_html(solicitacao):
    """Cria o conteúdo HTML do email"""
    data = datetime.fromisoformat(solicitacao['data'].replace('Z', '+00:00'))
    data_formatada = data.strftime('%d/%m/%Y às %H:%M')
    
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
            .alert {{ background: #fff3cd; padding: 15px; margin: 20px 0; border-radius: 5px; border-left: 4px solid #ffc107; }}
            .footer {{ text-align: center; color: #666; font-size: 12px; margin-top: 20px; }}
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
                <p><strong>ID da Solicitação:</strong> #{solicitacao['id']}</p>
                
                <div class="info-box">
                    <h3>📋 Dados do Cliente</h3>
                    <p><strong>Nome:</strong> {solicitacao['cliente']['nome']}</p>
                    <p><strong>Email:</strong> {solicitacao['cliente']['email']}</p>
                    <p><strong>Telefone:</strong> {solicitacao['cliente']['telefone']}</p>
                    <p><strong>CPF:</strong> {solicitacao['cliente']['cpf']}</p>
                    <p><strong>Renda Mensal:</strong> R$ {solicitacao['cliente']['renda']:,.2f}</p>
                </div>
                
                <div class="info-box">
                    <h3>💰 Financiamento Solicitado</h3>
                    <p><strong>Tipo:</strong> {solicitacao['financiamento']['tipo']}</p>
                    <p><strong>Valor:</strong> R$ {solicitacao['financiamento']['valor']:,.2f}</p>
                    <p><strong>Prazo:</strong> {solicitacao['financiamento']['prazo']} meses</p>
                    <p><strong>Parcela Simulada:</strong> R$ {solicitacao['financiamento']['parcela']:,.2f}</p>
                </div>
                
                <div class="alert">
                    <p><strong>⚠️ AÇÃO NECESSÁRIA:</strong></p>
                    <p>Entre em contato com o cliente através do email ou telefone fornecido.</p>
                    <p>Cliente está aguardando proposta de financiamento.</p>
                </div>
            </div>
            
            <div class="footer">
                <p>Email automático da plataforma FinanCity</p>
                <p>ID de rastreamento: {solicitacao['id']}</p>
            </div>
        </div>
    </body>
    </html>
    """
    return html

def enviar_email_smtp(destinatario, assunto, corpo_html, smtp_config):
    """Envia email via SMTP com rastreamento de erro detalhado"""
    try:
        msg = MIMEMultipart('alternative')
        msg['From'] = smtp_config['user']
        msg['To'] = destinatario
        msg['Subject'] = assunto
        
        parte_html = MIMEText(corpo_html, 'html', 'utf-8')
        msg.attach(parte_html)
        
        print(f"🔌 Conectando a {smtp_config['host']}:{smtp_config['port']}...")
        server = smtplib.SMTP(smtp_config['host'], smtp_config['port'], timeout=30)
        server.set_debuglevel(1)  # Ativa debug para ver detalhes
        server.starttls()
        
        print(f"🔐 Autenticando como {smtp_config['user']}...")
        server.login(smtp_config['user'], smtp_config['pass'])
        
        print(f"📤 Enviando para {destinatario}...")
        server.send_message(msg)
        server.quit()
        
        print(f"✅ Email enviado com SUCESSO para {destinatario}!")
        return {'sucesso': True, 'erro': None}
        
    except smtplib.SMTPAuthenticationError as e:
        erro = f"Erro de autenticação: {str(e)}"
        print(f"❌ {erro}")
        return {'sucesso': False, 'erro': erro}
    except smtplib.SMTPException as e:
        erro = f"Erro SMTP: {str(e)}"
        print(f"❌ {erro}")
        return {'sucesso': False, 'erro': erro}
    except Exception as e:
        erro = f"Erro geral: {str(e)}"
        print(f"❌ {erro}")
        return {'sucesso': False, 'erro': erro}

def processar_emails_pendentes():
    """Processa todos os emails pendentes"""
    print("="*80)
    print("PROCESSADOR DE EMAILS PENDENTES - FinanCity")
    print("="*80)
    print()
    
    # Carregar dados (em produção, isso viria de um banco de dados)
    dados = carregar_dados_localstorage()
    
    smtp_config = dados['smtp_config']
    logs_emails = dados['logs_emails']
    solicitacoes = dados['solicitacoes']
    emails_bancos = dados['emails_bancos']
    
    # Filtrar emails pendentes
    emails_pendentes = [log for log in logs_emails if log['status'] == 'pendente']
    
    if not emails_pendentes:
        print("✅ Nenhum email pendente para processar.")
        return
    
    print(f"📧 {len(emails_pendentes)} email(s) pendente(s) encontrado(s).\n")
    
    enviados = 0
    falhas = 0
    
    for log in emails_pendentes:
        print(f"\n{'='*80}")
        print(f"Processando email #{log['id']} para {log['banco']}")
        print(f"{'='*80}")
        
        # Buscar solicitação correspondente
        solicitacao = next((s for s in solicitacoes if s['id'] == log['solicitacaoId']), None)
        
        if not solicitacao:
            print(f"⚠️ Solicitação #{log['solicitacaoId']} não encontrada. Pulando...")
            continue
        
        # Criar email
        assunto = f"Nova Solicitação de {solicitacao['financiamento']['tipo']} - Cliente Aguardando Contato"
        corpo_html = criar_email_html(solicitacao)
        
        # Enviar email
        resultado = enviar_email_smtp(log['emailDestino'], assunto, corpo_html, smtp_config)
        
        # Atualizar log
        if resultado['sucesso']:
            log['status'] = 'enviado'
            log['mensagemErro'] = None
            enviados += 1
        else:
            log['status'] = 'falha'
            log['mensagemErro'] = resultado['erro']
            falhas += 1
    
    # Salvar logs atualizados (em produção, salvar no banco de dados)
    print(f"\n{'='*80}")
    print("RESUMO DO PROCESSAMENTO")
    print(f"{'='*80}")
    print(f"✅ Enviados: {enviados}")
    print(f"❌ Falhas: {falhas}")
    print(f"📊 Total processado: {enviados + falhas}")
    print()
    
    # Aqui você salvaria os logs atualizados no localStorage/banco de dados
    print("💾 Logs atualizados. Verifique o painel administrativo para ver o status.")

if __name__ == "__main__":
    processar_emails_pendentes()
