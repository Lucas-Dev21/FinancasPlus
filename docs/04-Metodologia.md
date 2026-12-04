
# Metodologia

<span style="color:red">Pré-requisitos: <a href="03-Product-design.md"> Product design</a></span>

Para abordar o problema da dificuldade de organização financeira dos jovens adultos, o grupo seguiu uma abordagem em três etapas. Primeiro, foi feito o levantamento com técnicas de Design Thinking (matriz CSD, mapa de stakeholders, entrevista qualitativa, personas e histórias de usuário). Depois, as telas foram prototipadas. Por fim, o sistema é desenvolvido e versionado em um repositório compartilhado. A equipe era formada por três integrantes, e se organiza de forma simples, por meio de grupos de conversa.
 
## Relação de ambientes de trabalho
 
| Ambiente                 | Ferramenta           | Finalidade                                                                  |
| ------------------------ | -------------------- | --------------------------------------------------------------------------- |
| Levantamento do problema | Miro                 | Construção dos artefatos de Design Thinking                                 |
| Prototipação             | Figma                | Elaboração do protótipo das telas e do fluxo de navegação                   |
| Desenvolvimento          | VS Code              | Escrita do código em HTML, CSS, JavaScript e Bootstrap                      |
| Versionamento do código  | GitHub               | Armazenamento do código-fonte e do histórico de alterações                  |
| Comunicação              | WhatsApp e Discord   | Conversa entre os integrantes e combinação das tarefas                      |

## Controle de versão
 
A ferramenta de controle de versão adotada no projeto foi o [Git](https://git-scm.com/), sendo que o [GitHub](https://github.com) foi utilizado para hospedagem do repositório [INSERIR LINK DO REPOSITÓRIO].
 
### Configuração do projeto
 
O repositório do projeto foi criado no GitHub, e todos os integrantes da equipe têm acesso para enviar alterações. O código é escrito no VS Code e enviado ao repositório por cada integrante, que trabalha em telas ou partes diferentes do sistema.
 
### Branches e merges
 
O projeto utiliza uma única branch, a `main`, que concentra todo o código. Todos os integrantes enviam suas alterações diretamente para ela. Como não são criadas outras branches nem pull requests, não há um processo de merge entre branches, e o projeto não adota uma convenção de nomes de branches.
 
### Commits
 
Os commits são feitos pelos próprios integrantes, a cada alteração enviada ao repositório. Não há um padrão definido para as mensagens de commit, e cada integrante escreve a sua da forma que achar mais adequada.
 
### Tags
 
O projeto não utiliza tags nem releases para marcar versões. O histórico de commits da branch `main` é o único registro da evolução do código.
 
### Issues
 
O projeto não utiliza issues do GitHub. As tarefas são combinadas e acompanhadas pelos grupos de conversa da equipe, no WhatsApp e no Discord. Por isso, não foi definida uma convenção de etiquetas (labels).

> **Links úteis**:
> - [Tutorial GitHub](https://guides.github.com/activities/hello-world/)
> - [Git e GitHub](https://www.youtube.com/playlist?list=PLHz_AreHm4dm7ZULPAmadvNhH6vk9oNZA)
> - [Comparando fluxos de trabalho](https://www.atlassian.com/br/git/tutorials/comparing-workflows)
> - [Understanding the GitHub flow](https://guides.github.com/introduction/flow/)
> - [The gitflow workflow - in less than 5 mins](https://www.youtube.com/watch?v=1SXpE08hvGs)

## Planejamento do projeto

###  Divisão de papéis

- Scrum Master: Maria Eduarda Martins de Almeida
- Product Owner: Lucas Henrique Ribeiro Gonçalves
- Equipe de Desenvolvimento: Lucas Henrique Ribeiro Gonçalves, Kauan Gabriel Pires de Assis, Maria Eduarda Martins de Almeida
- Equipe de Design: Lucas Henrique Ribeiro Gonçalves, Kauan Gabriel Pires de Assis, Maria Eduarda Martins de Almeida

> **Links úteis**:
> - [11 passos essenciais para implantar Scrum no seu projeto](https://mindmaster.com.br/scrum-11-passos/)
> - [Scrum em 9 minutos](https://www.youtube.com/watch?v=XfvQWnRgxG0)
> - [Os papéis do Scrum e a verdade sobre cargos nessa técnica](https://www.atlassian.com/br/agile/scrum/roles)

### Processo
 
O processo do grupo combina o Design Thinking, usado para entender o problema, com práticas do Framework Scrum, usadas para organizar o desenvolvimento.
 
#### Design Thinking
 
As atividades de Design Thinking foram realizadas pelo grupo de forma colaborativa, no Miro. O processo seguiu as etapas abaixo:
 
1. **Descrição do problema:** definição da dificuldade que jovens adultos têm em organizar e controlar a própria vida financeira, que motiva o projeto.
2. **Matriz de alinhamento CSD:** organização do que o grupo já sabe (certezas), do que apenas supõe (suposições) e do que ainda não sabe (dúvidas) sobre o problema.
3. **Mapa de stakeholders:** identificação das pessoas e das entidades envolvidas no problema, separadas em fundamentais, importantes e influenciadoras.
4. **Entrevista qualitativa:** levantamento de informações sobre como os jovens lidam com o dinheiro, com os principais pontos reunidos em highlights de pesquisa.
5. **Personas e mapas de empatia:** criação de três personas (Lucas Ferreira, Juliana Martins e Rafael Oliveira), cada uma com sua proposta de valor.
6. **Histórias de usuários:** escrita das necessidades de cada persona, que serviram de base para os requisitos do projeto.
#### Scrum
 
O grupo aplica práticas do Framework Scrum: o trabalho é organizado em sprints, com uma reunião de planejamento no início de cada sprint, para definir o que será feito, e uma revisão ao final, para avaliar o que foi entregue.
 
O grupo não utiliza o GitHub Projects. As tarefas de cada sprint são combinadas e acompanhadas pelos grupos de conversa no WhatsApp e no Discord, e o código é enviado ao repositório no GitHub. Por isso, não há um quadro Kanban a ser apresentado.
 
> **Links úteis**:
> - [GitHub Projects - YouTube](https://www.youtube.com/playlist?list=PLiO7XHcmTsldZR93nkTFmmWbCEVF_8F5H)
> - [Planejamento e gestão ágil de projetos](https://pucminas.instructure.com/courses/87878/pages/unidade-2-tema-2-utilizacao-de-ferramentas-para-controle-de-versoes-de-software)
> - [Sobre quadros de projeto](https://docs.github.com/pt/issues/organizing-your-work-with-project-boards/managing-project-boards/about-project-boards)
> - [Project management, made simple](https://github.com/features/project-management/)
> - [Como criar backlogs no GitHub](https://www.youtube.com/watch?v=RXEy6CFu9Hk)
> - [Tutorial slack](https://slack.com/intl/en-br/)

## Ferramentas
 
Os artefatos do projeto são desenvolvidos a partir de diversas plataformas, e a relação dos ambientes com o seu respectivo propósito é apresentada na tabela que se segue.
 
| Ambiente                                  | Plataforma                       | Link de acesso                       |
| ----------------------------------------- | -------------------------------- | ------------------------------------ |
| Processo de Design Thinking               | Miro                             | [INSERIR LINK]                       |
| Projeto de interface (protótipo das telas) | Figma                            | https://www.figma.com/design/4yHF8Rv9F9dO60XTmqvNYi/Finan%C3%A7as-?node-id=0-1&amp;t=bJk51TPqNOaKWUt0-1                       |
| Editor de código                          | Visual Studio Code (VS Code)     | https://code.visualstudio.com        |
| Repositório de código-fonte               | GitHub                           | https://github.com/ICEI-PUC-Minas-PCO-ADS-TI/pco-si-2026-2-p1-tiawfe-0617101-group-1                       |
| Documentos do projeto                     | GitHub (mesmo repositório)       |https://github.com/ICEI-PUC-Minas-PCO-ADS-TI/pco-si-2026-2-p1-tiawfe-0617101-group-1                       |
| Hospedagem                                | Vercel                           | [INSERIR LINK]                       |
| Comunicação e combinação de tarefas       | WhatsApp e Discord               | Grupos da equipe (acesso restrito)   |
 
As tecnologias utilizadas no desenvolvimento do sistema, uma aplicação web voltada para dispositivos móveis, são apresentadas a seguir.
 
| Tecnologia  | Tipo                  | Uso no projeto                                                 |
| ----------- | --------------------- | -------------------------------------------------------------- |
| HTML        | Linguagem de marcação | Estrutura das páginas da aplicação web                         |
| CSS         | Linguagem de estilo   | Aparência e organização visual das telas                       |
| JavaScript  | Linguagem de programação | Comportamento e interatividade das telas                    |
| Bootstrap   | Framework de interface | Componentes visuais e layout responsivo para dispositivos móveis |
| Git         | Controle de versão    | Registro do histórico de alterações do código-fonte            |