"""
Script para gerar relatórios financeiros e análises
"""

import json
from datetime import datetime

def gerar_relatorio_taxas(bancos_data):
    """
    Gera relatório comparativo de taxas entre bancos
    """
    print("=" * 60)
    print("RELATÓRIO COMPARATIVO DE TAXAS")
    print("=" * 60)
    print(f"Data: {datetime.now().strftime('%d/%m/%Y %H:%M')}\n")
    
    tipos = ['pessoal', 'veiculo', 'imovel', 'reforma']
    
    for tipo in tipos:
        print(f"\n{tipo.upper().replace('_', ' ')}")
        print("-" * 60)
        
        taxas_banco = []
        for banco in bancos_data:
            taxa = banco['taxas'][tipo] * 100
            taxas_banco.append((banco['nome'], taxa))
        
        taxas_banco.sort(key=lambda x: x[1])
        
        for nome, taxa in taxas_banco:
            print(f"{nome:.<40} {taxa:>6.2f}% a.m.")
        
        media = sum(t[1] for t in taxas_banco) / len(taxas_banco)
        print(f"\nMédia do mercado: {media:.2f}% a.m.")

def calcular_economia(valor, taxa_alta, taxa_baixa, prazo):
    """
    Calcula a economia ao escolher a menor taxa
    """
    def parcela_price(v, t, p):
        if t == 0:
            return v / p
        return v * (t * (1 + t)**p) / ((1 + t)**p - 1)
    
    parcela_alta = parcela_price(valor, taxa_alta / 100, prazo)
    parcela_baixa = parcela_price(valor, taxa_baixa / 100, prazo)
    
    total_alto = parcela_alta * prazo
    total_baixo = parcela_baixa * prazo
    
    economia = total_alto - total_baixo
    
    return {
        'parcela_economia': parcela_alta - parcela_baixa,
        'total_economia': economia,
        'percentual_economia': (economia / total_alto) * 100
    }

if __name__ == '__main__':
    # Exemplo de uso
    bancos = [
        {
            'nome': 'Banco Nacional',
            'taxas': {'pessoal': 0.025, 'veiculo': 0.018, 'imovel': 0.009, 'reforma': 0.015}
        },
        {
            'nome': 'Caixa Federal',
            'taxas': {'pessoal': 0.028, 'veiculo': 0.019, 'imovel': 0.0085, 'reforma': 0.016}
        },
        {
            'nome': 'Banco do Brasil',
            'taxas': {'pessoal': 0.026, 'veiculo': 0.017, 'imovel': 0.0088, 'reforma': 0.014}
        }
    ]
    
    gerar_relatorio_taxas(bancos)
    
    print("\n" + "=" * 60)
    print("ANÁLISE DE ECONOMIA")
    print("=" * 60)
    
    valor = 50000
    prazo = 48
    economia = calcular_economia(valor, 2.0, 1.7, prazo)
    
    print(f"\nFinanciamento de R$ {valor:,.2f} em {prazo} meses")
    print(f"Comparação: Taxa 2.0% vs 1.7% a.m.\n")
    print(f"Economia por parcela: R$ {economia['parcela_economia']:,.2f}")
    print(f"Economia total: R$ {economia['total_economia']:,.2f}")
    print(f"Percentual de economia: {economia['percentual_economia']:.2f}%")
