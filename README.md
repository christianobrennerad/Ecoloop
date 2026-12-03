# ♻ EcoLoop — Site institucional e MVP

**Transformando resíduos em novas oportunidades.**

EcoLoop é um MVP de economia circular que propõe conectar empresas geradoras de resíduos a cooperativas, recicladores e parceiros industriais. O protótipo permite demonstrar cadastro, classificação, correspondência, logística e rastreabilidade, com indicadores ambientais e econômicos ilustrativos.

## Acesse o EcoLoop online

- **[Site institucional](https://christianobrennerad.github.io/Ecoloop/)** — proposta, funcionalidades, perfis e simulador de impacto.
- **[Plataforma web de serviços](https://christianobrennerad.github.io/Ecoloop/web/)** — jornada funcional em layout desktop com navegação lateral e perfis demonstrativos.
- **[Aplicativo — MVP interativo](https://christianobrennerad.github.io/Ecoloop/app/)** — login demonstrativo, fluxos de empresa, cooperativa e administrador, acessibilidade.

Acesse diretamente pelo navegador, sem instalar programas.

## Design e demonstração

- [MVP consolidado no Figma — projeto oficial](https://www.figma.com/design/f1Z3U3XRML8jVenvoxHM9i?node-id=2-2)
- [QA e cenários BDD](https://www.figma.com/design/f1Z3U3XRML8jVenvoxHM9i?node-id=5-145)

O projeto visual foi consolidado em uma única prancha, sem duplicação da jornada mobile: 7 telas mobile, dashboard desktop, design system, 6 estados BDD e roteiro de pitch. A navegação interativa entre frames e a autenticação real ainda não foram implementadas.
- [Tela de login atualizada](https://www.figma.com/design/f1Z3U3XRML8jVenvoxHM9i?node-id=22-33)

O Figma é o repositório de design; Git controla a evolução do código. A versão web inclui login e recuperação demonstrativos, sem autenticação real.

## Funcionalidades

| Recurso | Estado |
|---|---|
| Cadastro de resíduos e validação | Demonstrável |
| Classificação e revisão manual | Simulação por regras |
| Correspondência com parceiros | Dados fictícios |
| Agendamento, falha e nova tentativa | Simulação local |
| Histórico e comprovante | Simulação local |
| Indicadores ambientais e financeiros | Fatores ilustrativos |
| Login e recuperação de senha | Simulação local, sem Google ou autenticação real |
| Acessibilidade | Ajuste de texto, alto contraste, redução de movimentos e navegação assistiva |
| Site institucional | Página responsiva com simulador ilustrativo |

## Executar localmente

Requisitos: navegador moderno; Node.js para testes; Git para versionamento. A aplicação não precisa de dependências npm; a automação BDD usa Cucumber e Playwright.

Abra `index.html` para a home, `web/index.html` para a plataforma desktop ou `app/index.html` para o MVP mobile. Como alternativa, com Python instalado, execute na pasta do projeto:

```bash
python -m http.server 8000
```

Acesse `http://localhost:8000` para o site, `http://localhost:8000/web/` para a plataforma desktop e `http://localhost:8000/app/` para o MVP mobile. Para simular um celular, use o modo responsivo do navegador. Os registros são mantidos no armazenamento local do navegador.

## Estrutura

```text
EcoLoop-Git/
├── index.html            # Site institucional responsivo
├── app/
│   └── index.html        # MVP interativo e acessibilidade
├── web/
│   └── index.html        # Plataforma de serviços para desktop
├── model.js              # Regras de negócio
├── assets/               # Logo e ilustrações
├── ecoloop.feature       # Cenários Gherkin em português
├── features/steps.cjs    # Step definitions Cucumber + Playwright
├── package.json          # Dependências e comandos de QA
├── tests.js              # Testes de negócio legados com Node.js
├── resultado-testes.txt  # Resultado da execução
├── .github/workflows/ci.yml # CI de testes
├── .gitignore
└── README.md
```

## Qualidade e BDD

```bash
npm install
npx playwright install chromium
npm test
# Plataforma desktop (Linux/macOS):
ECOLOOP_TARGET=web npm run test:bdd
```

No PowerShell: `$env:ECOLOOP_TARGET='web'; npm run test:bdd`. O padrão é app. Cada cenário inicia em um contexto de navegador isolado.

| ID | Cenário | Resultado esperado |
|---|---|---|
| BDD-01 | Quantidade zero ou inválida | Bloquear cadastro |
| BDD-02 | Classificação inconclusiva | Oferecer revisão manual |
| BDD-03 | Nenhum parceiro no raio | Permitir ampliar busca |
| BDD-04 | Falha no agendamento | Permitir nova tentativa sem duplicação |
| BDD-05 | Agendamento válido | Criar registro rastreável |
| BDD-06 | Destinação pendente | Impedir emissão de comprovante |

O Cucumber interpreta diretamente `ecoloop.feature` e executa as definições em `features/steps.cjs`, que comandam o Chromium via Playwright. A CI executa os seis cenários em app e web, além dos testes de negócio legados (`node tests.js`). O arquivo Gherkin é a especificação executável. O cenário BDD-05 reflete a jornada atual: Solicitação → Aceite → Agendamento pela cooperativa. Relatórios HTML/JSON e capturas de falhas ficam em `reports/` e são disponibilizados como artefatos no Actions, inclusive quando falham. Os testes usam dados fictícios, armazenamento local e navegador emulado; não validam serviços reais ou dispositivos físicos. O modelo legado tem regras históricas e não substitui o BDD da interface.

## Histórico de atualização do design

- Consolidação do MVP no arquivo original do Figma.
- Preservação da tela de login e senha, dashboard e cenários QA.
- Remoção da segunda prancha redundante e atualização dos links oficiais.
- Evolução do MVP web: perfis dinâmicos e acessibilidade.
- Separação do site institucional na raiz e do aplicativo em `app/`; imagens compartilhadas em `assets/`.

## Identidade visual

Tipografia Inter (com fallback Arial), símbolo de infinito e folha, cartões arredondados e paleta: `#0B6623`, `#148C3A`, `#22B14C`, `#A6E57A`, `#E8F9E9`.

## Pitch (3 minutos)

1. Apresente o problema do descarte de materiais com valor econômico.
2. Cadastre 500 kg de PEAD e demonstre a classificação simulada.
3. Escolha um parceiro e solicite a coleta.
4. Mostre um cenário de erro e sua recuperação.
5. Simule a conclusão, apresente indicadores e comprovante.
6. Proponha um piloto com empresas e cooperativas.

## Próximas etapas

- Implementar autenticação segura, recuperação de senha e controle de acesso.
- Construir API e banco de dados, integrar classificação de materiais e logística reais.
- Validar fatores de emissões, custos e regras de destinação.
- Adicionar testes de interface, acessibilidade e dispositivos móveis.
- Validar o piloto com parceiros reais e revisar requisitos de privacidade (LGPD).

## Versionamento e publicação

Repositório: [christianobrennerad/Ecoloop](https://github.com/christianobrennerad/Ecoloop). Branch principal: `main`.

```bash
git clone https://github.com/christianobrennerad/Ecoloop.git
cd Ecoloop
npm install
npx playwright install chromium
npm test
```

O repositório remoto preserva o commit de criação do GitHub. O pacote local mantém o histórico Git original. Não inclua senhas, tokens ou arquivos `.env`. A licença de distribuição ainda não foi definida.

**Nota de publicação:** o site e o aplicativo compartilham os arquivos de imagem em `assets/`; os testes de negócio permanecem na raiz para preservar o fluxo de CI.

## Limitações

Este projeto é uma aplicação web responsiva para demonstração, não um aplicativo nativo. Não há servidor, autenticação real, IA treinada, integração de mapas ou pagamentos. Os parceiros, preços e fatores de CO₂ são fictícios/ilustrativos. O comprovante não possui validade ambiental ou jurídica. Não utilizar dados reais ou credenciais pessoais no protótipo.


## Adequação ao Projeto A3 — UNP

UC: Exploração Digital e Fundamentos Tecnológicos. Professor: Erivelton Lima.

O MVP é um protótipo navegável acadêmico. A autenticação, permissões, notificações, recuperação de senha, IA, parceiros e indicadores são demonstrativos, sem backend ou segurança de produção. Não inserir dados pessoais reais.

### Jornadas para apresentação
1. Empresa: entrar, cadastrar resíduo, confirmar classificação, escolher parceiro, solicitar coleta e acompanhar.
2. Cooperativa: entrar, consultar solicitações, aceitar, agendar e confirmar recebimento.
3. Administrador: entrar, validar/bloquear usuários, consultar políticas de acesso e monitorar operações.
4. Empresa: retornar ao perfil empresarial e consultar o comprovante demonstrativo após recebimento.

### Permissões
| Ação | Empresa | Cooperativa | Administrador |
|---|---|---|---|
| Cadastrar resíduo e solicitar coleta | Sim | Não | Não |
| Aceitar, agendar e confirmar recebimento | Não | Sim | Não |
| Validar/bloquear usuários | Não | Não | Sim |
| Monitoramento geral | Não | Não | Sim |
| Editar próprio perfil | Sim | Sim | Sim |

O estado das operações é compartilhado localmente para demonstrar a jornada entre perfis. A gestão de contas é ilustrativa e não representa controle real de autorização. O comprovante não possui validade legal ou ambiental. A IA atual simula classificação por regras, não interpreta fotografias. Em produção, seria necessário validar fatores ambientais, limitar acesso aos dados de cada organização e implementar autenticação, autorização e auditoria.

A proposta mantém a economia circular como vínculo com a UC NEST: transformar resíduos em oportunidades de reaproveitamento e valor econômico. BDD e código são complementares, não exigências técnicas da A3.

A revisão baseia-se nas seções 1–12 visíveis das orientações do professor; a seção 13 aparece parcialmente nas capturas. Os novos fluxos requerem validação manual em navegador e sincronização com o protótipo Figma.

## Home interativa e plataforma web

A home possui um ecossistema circular animado com etapas selecionáveis, botão de pausa e respeito à preferência de movimento reduzido, catálogo de serviços e simulador ilustrativo. A plataforma `web/` mantém os fluxos do MVP em layout desktop, com menu lateral, e permite abrir a tela de login com perfil preselecionado (`?perfil=empresa`, `?perfil=coop`, `?perfil=admin`). Os registros e preferências do MVP são compartilhados por armazenamento local quando as duas interfaces são abertas na mesma origem e navegador. Não há sincronização entre dispositivos ou autenticação real.
