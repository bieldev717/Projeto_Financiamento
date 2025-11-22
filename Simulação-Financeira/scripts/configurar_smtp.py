"""
Script auxiliar para testar configurações SMTP antes de usar no sistema principal.
Execute este script para verificar se suas credenciais SMTP estão corretas.
"""

import smtplib
from email.mime.text import MIMEText


def testar_smtp(host, port, user, password):
    """Testa a conexão SMTP com as credenciais fornecidas"""

    try:
        print(f"🔄 Tentando conectar ao servidor {host}:{port}...")

        # Conectar ao servidor
        server = smtplib.SMTP(host, port, timeout=10)
        server.starttls()

        print(f"🔐 Tentando fazer login como {user}...")
        server.login(user, password)

        print("✅ Conexão SMTP bem-sucedida!")
        print(f"✅ Login realizado com sucesso!")

        # Enviar email de teste
        resposta = input("\nDeseja enviar um email de teste? (s/n): ")

        if resposta.lower() == "s":
            destinatario = input("Digite o email de destino: ")

            msg = MIMEText("Este é um email de teste do sistema FinanCity.", "plain", "utf-8")
            msg["From"] = user
            msg["To"] = destinatario
            msg["Subject"] = "Teste de Configuração SMTP - FinanCity"

            server.send_message(msg)
            print(f"\n✅ Email de teste enviado para {destinatario}!")

        server.quit()
        return True

    except smtplib.SMTPAuthenticationError:
        print("❌ ERRO: Falha na autenticação. Verifique seu email e senha.")
        print("\n💡 Dica: Se estiver usando Gmail, você precisa criar uma 'Senha de App':")
        print("   https://myaccount.google.com/apppasswords")
        return False

    except smtplib.SMTPException as e:
        print(f"❌ ERRO SMTP: {str(e)}")
        return False

    except Exception as e:
        print(f"❌ ERRO: {str(e)}")
        return False


if __name__ == "__main__":
    print("=" * 70)
    print("TESTE DE CONFIGURAÇÃO SMTP - FinanCity")
    print("=" * 70)
    print()

    print("Digite suas configurações SMTP:")
    print()

    host = input("Servidor SMTP (ex: smtp.gmail.com): ").strip()
    port = int(input("Porta (geralmente 587): ").strip() or "587")
    user = input("Seu email: ").strip()
    password = input("Sua senha (ou senha de app): ").strip()

    print()
    print("=" * 70)

    sucesso = testar_smtp(host, port, user, password)

    print("=" * 70)

    if sucesso:
        print("\n✅ Suas configurações estão corretas!")
        print("Você pode usar estas configurações no painel administrativo.")
    else:
        print("\n❌ Suas configurações estão incorretas.")
        print("Corrija os dados e tente novamente.")
