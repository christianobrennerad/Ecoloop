# language: pt
Funcionalidade: Jornada circular EcoLoop
  Cenário: BDD-01 Quantidade inválida
    Dado que o usuário cadastrou 0 kg
    Quando tentar avançar
    Então o sistema bloqueia o cadastro e orienta a correção
  Cenário: BDD-02 Classificação inconclusiva
    Dado que a confiança da classificação é baixa
    Quando o material for analisado
    Então o sistema oferece revisão manual
  Cenário: BDD-03 Sem parceiro disponível
    Dado que não existem parceiros no raio informado
    Quando o usuário buscar correspondências
    Então o sistema informa a ausência e oferece ampliação da busca
  Cenário: BDD-04 Falha no agendamento
    Dado que ocorreu falha de conexão
    Quando o usuário solicitar coleta
    Então nenhum registro será criado e será possível tentar novamente sem duplicação
  Cenário: BDD-05 Agendamento bem-sucedido
    Dado que o usuário selecionou um parceiro compatível
    Quando solicitar a coleta e a cooperativa aceitar e agendar
    Então o sistema gera um registro rastreável com status Agendada
  Cenário: BDD-06 Comprovante pendente
    Dado que a destinação ainda não foi concluída
    Quando o usuário consultar o comprovante
    Então o sistema impede a emissão até a confirmação
