"""
Script Python para processar simulações de financiamento
Pode ser usado como backend alternativo
"""

import json
import math

def calcular_parcela_price(valor, taxa_mensal, prazo):
    """
    Calcula a parcela usando a Tabela Price
    
    Args:
        valor: Valor financiado
        taxa_mensal: Taxa de juros mensal (em decimal, ex: 0.02 para 2%)
        prazo: Número de meses
    
    Returns:
        Valor da parcela mensal
    """
    if taxa_mensal == 0:
        return valor / prazo
    
    parcela = valor * (taxa_mensal * math.pow(1 + taxa_mensal, prazo)) / \
              (math.pow(1 + taxa_mensal, prazo) - 1)
    
    return parcela

def processar_simulacao(dados_entrada):
    """
    Processa uma simulação de financiamento
    
    Args:
        dados_entrada: Dicionário com tipo, valor, prazo, renda
    
    Returns:
        Lista de opções de financiamento
    """
    
    # Bancos e suas taxas (em decimal)
    bancos = [
        {
            'nome': 'Banco Nacional',
            'taxas': {
                'pessoal': 0.025,
                'veiculo': 0.018,
                'imovel': 0.009,
                'reforma': 0.015
            }
        },
        {
            'nome': 'Caixa Federal',
            'taxas': {
                'pessoal': 0.028,
                'veiculo': 0.019,
                'imovel': 0.0085,
                'reforma': 0.016
            }
        },
        {
            'nome': 'Banco do Brasil',
            'taxas': {
                'pessoal': 0.026,
                'veiculo': 0.017,
                'imovel': 0.0088,
                'reforma': 0.014
            }
        }
    ]
    
    tipo = dados_entrada['tipo']
    valor = dados_entrada['valor']
    prazo = dados_entrada['prazo']
    renda = dados_entrada['renda']
    
    # Máximo de 30% da renda comprometido
    max_parcela = renda * 0.3
    
    opcoes = []
    
    for banco in bancos:
        taxa = banco['taxas'].get(tipo, 0)
        parcela = calcular_parcela_price(valor, taxa, prazo)
        total_pago = parcela * prazo
        juros_total = total_pago - valor
        
        if parcela <= max_parcela:
            opcoes.append({
                'banco': banco['nome'],
                'taxa_percentual': taxa * 100,
                'parcela': parcela,
                'total_pago': total_pago,
                'juros_total': juros_total
            })
    
    # Ordenar por menor parcela
    opcoes.sort(key=lambda x: x['parcela'])
    
    return opcoes

def analise_capacidade_pagamento(renda, despesas_fixas):
    """
    Analisa a capacidade de pagamento do cliente
    
    Args:
        renda: Renda mensal
        despesas_fixas: Total de despesas fixas mensais
    
    Returns:
        Dicionário com análise
    """
    renda_disponivel = renda - despesas_fixas
    capacidade_endividamento = renda * 0.3
    
    return {
        'renda_disponivel': renda_disponivel,
        'capacidade_maxima': capacidade_endividamento,
        'percentual_comprometido': (despesas_fixas / renda) * 100,
        'aprovado': renda_disponivel >= capacidade_endividamento
    }

# Exemplo de uso
if __name__ == '__main__':
    # Exemplo de simulação
    dados = {
        'tipo': 'veiculo',
        'valor': 1,
        'prazo': 6,
        'renda': 1
    }
    
    print("=== SIMULADOR DE FINANCIAMENTO ===\n")
    print(f"Tipo: {dados['tipo'].title()}")
    print(f"Valor: R$ {dados['valor']:,.2f}")
    print(f"Prazo: {dados['prazo']} meses")
    print(f"Renda: R$ {dados['renda']:,.2f}\n")
    
    resultados = processar_simulacao(dados)
    
    if resultados:
        print("OPÇÕES DISPONÍVEIS:\n")
        for i, opcao in enumerate(resultados, 1):
            print(f"{i}. {opcao['banco']}")
            print(f"   Taxa: {opcao['taxa_percentual']:.2f}% a.m.")
            print(f"   Parcela: R$ {opcao['parcela']:,.2f}")
            print(f"   Total a pagar: R$ {opcao['total_pago']:,.2f}")
            print(f"   Juros: R$ {opcao['juros_total']:,.2f}\n")
    else:
        print("Nenhuma opção disponível para este perfil.")
