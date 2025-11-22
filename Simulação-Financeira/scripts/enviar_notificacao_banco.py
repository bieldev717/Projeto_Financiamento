"""
Script para simular envio de notificação para bancos
Quando um cliente solicita contratação, este script pode ser usado
para enviar os dados do cliente para o email do banco.
"""

import json
from datetime import datetime


def formatar_solicitacao(solicitacao):
    """Formata os dados da solicitação para envio"""

    data = datetime.fromisoformat(solicitacao["data"].replace("Z", "+00:00"))
    data_formatada = data.strftime("%d/%m/%Y às %H:%M")

    mensagem = f"""
    ===================================================
    NOVA SOLICITAÇÃO DE FINANCIAMENTO - FinanCity
    ===================================================

    Data da Solicitação: {data_formatada}
    
    DADOS DO CLIENTE:
    -----------------
    Nome: {solicitacao['cliente']['nome']}
    Email: {solicitacao['cliente']['email']}
    Telefone: {solicitacao['cliente']['telefone']}
    CPF: {solicitacao['cliente']['cpf']}
    Renda Mensal: R$ {solicitacao['cliente']['renda']:,.2f}
    
    DADOS DO FINANCIAMENTO SOLICITADO:
    ----------------------------------
    Instituição Escolhida: {solicitacao['financiamento']['banco']}
    Tipo de Financiamento: {solicitacao['financiamento']['tipo']}
    Valor Solicitado: R$ {solicitacao['financiamento']['valor']:,.2f}
    Prazo Desejado: {solicitacao['financiamento']['prazo']} meses
    
    ===================================================
    
    Por favor, entre em contato com o cliente o mais breve possível.
    
    Atenciosamente,
    Equipe FinanCity
    """

    return mensagem


def simular_envio_email(destinatario, assunto, mensagem):
    """
    Simula o envio de email para o banco
    Em produção, você usaria uma biblioteca como smtplib ou um serviço como SendGrid
    """
    print(f"\n{'=' * 70}")
    print(f"SIMULAÇÃO DE ENVIO DE EMAIL")
    print(f"{'=' * 70}")
    print(f"Para: {destinatario}")
    print(f"Assunto: {assunto}")
    print(f"\nConteúdo:")
    print(mensagem)
    print(f"{'=' * 70}\n")
    return True


def processar_solicitacoes():
    """
    Processa todas as solicitações pendentes e simula envio de notificações
    """
    print("Iniciando processamento de solicitações...")

    # Em um sistema real, você leria do banco de dados
    # Aqui vamos simular com dados de exemplo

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
            "banco": "Banco Nacional",
            "tipo": "Crédito Pessoal",
            "valor": 50000.00,
            "prazo": 48,
        },
    }

    # Formatar mensagem
    mensagem = formatar_solicitacao(solicitacao_exemplo)

    # Simular envio de email
    email_banco = "financeiro@banconacional.com.br"
    assunto = f"Nova Solicitação de {solicitacao_exemplo['financiamento']['tipo']} - Cliente: {solicitacao_exemplo['cliente']['nome']}"

    sucesso = simular_envio_email(email_banco, assunto, mensagem)

    if sucesso:
        print("✅ Notificação enviada com sucesso!")
    else:
        print("❌ Erro ao enviar notificação")


if __name__ == "__main__":
    print("=" * 70)
    print("SISTEMA DE NOTIFICAÇÃO PARA BANCOS - FinanCity")
    print("=" * 70)
    processar_solicitacoes()
