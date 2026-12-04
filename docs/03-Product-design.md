# Product design

<span style="color:red">Pré-requisitos: <a href="02-Product-discovery.md"> Product discovery</a></span>


## Histórias de usuários

Com base na análise das personas, foram identificadas as seguintes histórias de usuários:

| EU COMO... `PERSONA` | QUERO/PRECISO ... `FUNCIONALIDADE` | PARA ... `MOTIVO/VALOR` |
|----------------------|------------------------------------|-------------------------|
| Lucas Ferreira | Receber instruções de como controlar meus gastos | Ter um controle melhor sobre o meu dinheiro |
| Lucas Ferreira | Receber orientações de como guardar dinheiro mensalmente | Ter uma reserva de segurança |
| Lucas Ferreira | Conhecer uma forma segura de investir | Ter um investimento de longo prazo e mais segurança no futuro |
| Lucas Ferreira | Acompanhar minha situação financeira com clareza | Ter mais tranquilidade financeira e realizar sonhos, como viajar e ajudar minha família |
| Juliana Martins | Aprender a criar metas de acordo com a minha realidade | Conquistar objetivos, como a casa própria e o carro |
| Juliana Martins | Criar uma reserva financeira | Ter dinheiro para imprevistos |
| Juliana Martins | Controlar meus gastos diários de forma simples | Saber exatamente para onde meu dinheiro vai no final do mês |
| Juliana Martins | Centralizar minhas contas e vencimentos | Não pagar multas ou juros desnecessários por esquecimento |
| Rafael Oliveira | Separar o dinheiro dos gastos do dinheiro de emergência | Não gastar minha reserva por impulso |
| Rafael Oliveira | Aprender a lidar melhor com as finanças | Ter uma organização financeira melhor |
| Rafael Oliveira | Acompanhar a minha evolução financeira | Ter controle do meu desempenho |
| Rafael Oliveira | Planejar minha aposentadoria | Ter uma vida financeiramente melhor na aposentadoria |


> **Links úteis**:
> - [Histórias de usuários com exemplos e template](https://www.atlassian.com/br/agile/project-management/user-stories)
> - [Como escrever boas histórias de usuário (user stories)](https://medium.com/vertice/como-escrever-boas-users-stories-hist%C3%B3rias-de-usu%C3%A1rios-b29c75043fac)
> - [User stories: requisitos que humanos entendem](https://www.luiztools.com.br/post/user-stories-descricao-de-requisitos-que-humanos-entendem/)
> - [Histórias de usuários: mais exemplos](https://www.reqview.com/doc/user-stories-example.html)
> - [9 common user story mistakes](https://airfocus.com/blog/user-story-mistakes/)


## Proposta de valor

**✳️✳️✳️ APRESENTE O DIAGRAMA DA PROPOSTA DE VALOR PARA CADA PERSONA ✳️✳️✳️**

##### Proposta para a persona XPTO ⚠️ EXEMPLO ⚠️

> * **Lucas Ferreira**:  
![Proposta de Valor Lucas](images/PropostaValorLucas.png)
> * **Rafael Oliveira**:  
![Proposta de Valor Rafael](images/PropostaValorRafael.png)
>* **Juliana Martins**:  
![Proposta de Valor Juliana](images/PropostaValorJuliana.png)


> **Links úteis**:
> - [O que é o canvas da proposta de valor e como usar?](https://www.youtube.com/watch?v=Iqb-8Q_eiiA)

## Requisitos

As tabelas a seguir apresentam os requisitos funcionais e não funcionais que detalham o escopo do projeto. Para determinar a prioridade dos requisitos, aplique uma técnica de priorização e detalhe como essa técnica foi aplicada.

Para determinar a prioridade dos requisitos, foi aplicada a técnica **MoSCoW**, adaptada para três níveis: *Must have* (ALTA), *Should have* (MÉDIA) e *Could have* (BAIXA). O nível *Won't have* não foi usado, pois todos os requisitos listados fazem parte do escopo. Cada requisito funcional foi avaliado por dois critérios:
 
- **Critério A:** o requisito é pré-requisito para o uso do aplicativo (por exemplo, criar conta e acessar o sistema).
- **Critério B:** o requisito atende diretamente ao problema central do projeto (organizar e controlar a vida financeira) e responde a histórias de usuário. Para isso, contou-se quantas personas (Lucas, Juliana e Rafael) têm histórias atendidas por ele. As histórias são citadas como H1 a H12, na ordem da tabela de histórias de usuários.
A classificação seguiu as regras abaixo:
 
- **ALTA:** atende ao critério A, ou atende ao critério B e é pedido por pelo menos duas personas.
- **MÉDIA:** atende ao critério B, mas é pedido por apenas uma persona, ou é necessário para o uso contínuo de um requisito de prioridade ALTA (por exemplo, recuperar o acesso ou editar uma meta).
- **BAIXA:** não atende diretamente ao problema central e apenas melhora a experiência ou a segurança.
Os requisitos não funcionais foram classificados como **ALTA** quando são restrições do projeto ou necessidades diretas do público, como o uso no celular e a facilidade de entendimento; como **MÉDIA** quando padronizam ou apoiam a experiência de uso; e como **BAIXA** quando são desejáveis, mas não afetam o funcionamento principal.
 
### Requisitos funcionais
 
| ID     | Descrição do Requisito                                                                                          | Prioridade |
| ------ | --------------------------------------------------------------------------------------------------------------- | ---------- |
| RF-001 | Permitir que o usuário crie uma conta com e-mail ou usuário e senha                                             | ALTA       |
| RF-002 | Permitir que o usuário acesse o aplicativo com e-mail ou usuário e senha                                        | ALTA       |
| RF-003 | Permitir que o usuário redefina a senha por meio do e-mail cadastrado                                           | MÉDIA      |
| RF-004 | Exibir o dinheiro disponível do mês, calculado após as despesas previstas                                       | ALTA       |
| RF-005 | Exibir o total de receitas do mês                                                                               | ALTA       |
| RF-006 | Exibir o total de despesas previstas do mês                                                                     | ALTA       |
| RF-007 | Exibir o percentual do orçamento mensal já utilizado                                                            | ALTA       |
| RF-008 | Exibir os gastos por categoria (Alimentação, Transporte, Moradia e Lazer), com valor e percentual               | ALTA       |
| RF-009 | Permitir que o usuário registre um gasto informando categoria, valor, data e descrição                          | ALTA       |
| RF-010 | Exibir o valor da reserva de emergência separado do dinheiro disponível para gastos                             | ALTA       |
| RF-011 | Permitir que o usuário crie metas financeiras informando nome, valor desejado, prazo e valor já guardado        | ALTA       |
| RF-012 | Listar as metas do usuário com valor guardado, percentual de progresso e prazo                                  | ALTA       |
| RF-013 | Permitir que o usuário registre aportes em uma meta, informando valor, data e observação (opcional)             | ALTA       |
| RF-014 | Exibir o histórico de aportes de uma meta                                                                       | MÉDIA      |
| RF-015 | Exibir o valor que falta para o usuário atingir uma meta                                                        | MÉDIA      |
| RF-016 | Calcular e exibir o valor mensal necessário para atingir uma meta no prazo definido                             | ALTA       |
| RF-017 | Permitir que o usuário edite uma meta                                                                           | MÉDIA      |
| RF-018 | Permitir que o usuário exclua uma meta                                                                          | MÉDIA      |
| RF-019 | Listar as contas do usuário com valor, data de vencimento e situação (pendente ou paga)                         | MÉDIA      |
| RF-020 | Exibir os próximos vencimentos na tela inicial                                                                  | MÉDIA      |
| RF-021 | Permitir que o usuário marque uma conta como paga                                                               | MÉDIA      |
| RF-022 | Alertar o usuário quando os gastos se aproximarem do limite mensal, informando o valor utilizado e o restante   | MÉDIA      |
| RF-023 | Exibir a lista de notificações do usuário (metas, contas, limite, aportes e planejamento)                       | BAIXA      |
| RF-024 | Exibir conteúdos educativos sobre controle de gastos e organização financeira                                   | ALTA       |
| RF-025 | Exibir orientações sobre como guardar dinheiro mensalmente                                                      | MÉDIA      |
| RF-026 | Exibir informações educativas sobre formas seguras de investimento                                              | MÉDIA      |
| RF-027 | Permitir que o usuário simule o planejamento da aposentadoria                                                   | MÉDIA      |
| RF-028 | Exibir relatórios e gráficos da evolução financeira do usuário                                                  | ALTA       |
| RF-029 | Permitir que o usuário configure os alertas do aplicativo                                                       | BAIXA      |
| RF-030 | Permitir que o usuário altere a senha                                                                           | BAIXA      |
| RF-031 | Permitir que o usuário ative a autenticação em duas etapas                                                      | BAIXA      |
| RF-032 | Permitir que o usuário ative o acesso por biometria                                                             | BAIXA      |
| RF-033 | Permitir que o usuário exclua a conta de forma permanente                                                       | BAIXA      |
| RF-034 | Exibir o nome e o e-mail do usuário nos dados da conta                                                          | BAIXA      |
 
### Requisitos não funcionais
 
| ID      | Descrição do Requisito                                                                                          | Prioridade |
| ------- | --------------------------------------------------------------------------------------------------------------- | ---------- |
| RNF-001 | O sistema deve ser responsivo, com layout adaptado a dispositivos móveis                                        | ALTA       |
| RNF-002 | O sistema deve ser desenvolvido com HTML, CSS, JavaScript e Bootstrap                                           | ALTA       |
| RNF-003 | A interface deve ser simples e intuitiva, com telas fáceis de entender                                          | ALTA       |
| RNF-004 | Os textos do sistema devem usar linguagem simples e direta                                                      | ALTA       |
| RNF-005 | O sistema deve apresentar o progresso das metas de forma visual, com barras de progresso e percentuais          | MÉDIA      |
| RNF-006 | O sistema deve exibir valores monetários em reais (R$)                                                          | MÉDIA      |
| RNF-007 | O sistema deve exibir datas no formato dd/mm/aaaa                                                               | MÉDIA      |
| RNF-008 | O sistema deve manter uma navegação padronizada entre as principais telas, por meio de uma barra de navegação fixa | MÉDIA   |
| RNF-009 | O sistema deve funcionar nas versões atuais dos principais navegadores (Chrome, Edge e Firefox)                 | MÉDIA      |
| RNF-010 | O sistema deve ocultar a senha digitada nos campos de senha                                                     | MÉDIA      |
| RNF-011 | O sistema deve carregar cada tela em no máximo 3 segundos                                                       | BAIXA      |
| RNF-012 | O sistema deve exibir uma confirmação após ações importantes, como a criação de uma meta                        | BAIXA      |


> **Links úteis**:
> - [O que são requisitos funcionais e requisitos não funcionais?](https://codificar.com.br/requisitos-funcionais-nao-funcionais/)
> - [Entenda o que são requisitos de software, a diferença entre requisito funcional e não funcional, e como identificar e documentar cada um deles](https://analisederequisitos.com.br/requisitos-funcionais-e-requisitos-nao-funcionais-o-que-sao/)


## Restrições
 
As restrições apresentadas a seguir limitam a solução candidata. O projeto está restrito aos itens apresentados na tabela a seguir.
 
| ID  | Restrição                                                                                                          |
| --- | ------------------------------------------------------------------------------------------------------------------ |
| 001 | O projeto deverá ser entregue até o final do semestre letivo, conforme o calendário da disciplina: 09/12/2026 |
| 002 | O sistema deverá ser desenvolvido com HTML, CSS, JavaScript e Bootstrap                                            |
| 003 | O sistema deverá ser uma aplicação web voltada para dispositivos móveis                                            |
| 004 | Não será desenvolvido um módulo de back-end, por se tratar de um projeto de front-end                |
| 005 | O desenvolvimento ficará a cargo da equipe de três integrantes                                                     |
| 006 | Não será feita integração com contas bancárias ou instituições financeiras; os dados serão informados pelo usuário |