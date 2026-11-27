# Direção de arte — Armazém 07

## Briefing

**Produto:** ferramenta simples de inventário para pequena operação, oficina ou almoxarifado.

**Usuário principal:** pessoa responsável por registrar materiais e conferir rapidamente o que precisa de reposição.

**Prioridade de experiência:** leitura rápida de saldo e alertas; registrar entrada ou saída sem navegar por um fluxo longo.

## Conceito visual: registro operacional / sinalização de almoxarifado

A interface lembra uma ficha de controle de materiais contemporânea, combinando uma base de papel técnico com contraste de sinalização industrial. Não é um dashboard corporativo genérico: não usa sidebar padrão, cartões arredondados repetidos, gradientes decorativos ou ilustrações de banco.

- **Paleta:** verde-carvão para estrutura e área de atividade; papel mineral para a superfície; laranja de segurança para ação principal e risco; verde suave para situação normal; amarelo de sinalização para reposição.
- **Tipografia:** Barlow Condensed para títulos e grandes números; DM Sans para leitura; DM Mono para SKUs, metadados e rótulos operacionais.
- **Grid:** cabeçalho institucional, título editorial assimétrico, faixa de indicadores separada por linhas, registro tabular como foco e coluna compacta para reposição/atividade. Em telas menores, a composição vira coluna única e os filtros empilham.
- **Componentes:** tabela com códigos e localização, tabs de situação, busca, filtro de categoria, diálogo de cadastro, diálogo de movimentação, alertas e histórico enxuto.
- **Interações:** entrada e saída por controles diretos na linha; diálogo com foco no campo relevante; feedback visível; bloqueio de saldo negativo; confirmação antes de restaurar os dados demonstrativos.
- **Acessibilidade:** HTML semântico, rótulos para campos, estados aria-pressed, foco visível, região aria-live, link para pular ao conteúdo e respeito a prefers-reduced-motion.

## Referências consultadas

1. **Figma Make** — https://www.figma.com/pt-br/make/ — referência de fluxo: prototipar com contexto, depois refinar e transitar entre tela e código.
2. **Manus AI Design** — https://manus.im/pt-br/tools/ai-design — referência de processo: pesquisar contexto e objetivo antes de compor; revisar/refinar elementos individualmente.
3. **Open Design** — https://github.com/nexu-io/open-design — referência conceitual para iteração colaborativa de design com agentes. Nenhum código ou asset desse repositório foi incorporado.
4. **Skillteca / frontend-design** — https://www.skillteca.com.br/ — referência de orientação para interfaces distintas e cuidadas, evitando padrões visuais genéricos.

Nenhuma tela, marca, ilustração ou componente proprietário foi copiado dessas referências.

## Validação responsiva planejada

- **Desktop (≥ 1051 px):** grade principal com registro e coluna lateral de alertas.
- **Tablet (761–1050 px):** conteúdo fluido com toolbar que permite quebra de linha; a tabela pode rolar horizontalmente sem quebrar a página.
- **Mobile (≤ 760 px):** métricas em duas colunas, conteúdo em uma coluna, painel auxiliar reorganizado, ações em largura total.
- **Mobile estreito (≤ 420 px):** formulário em coluna única e tabela contida em área com rolagem horizontal.

A implementação contém os breakpoints acima. A inspeção visual real por screenshot em dois tamanhos de viewport não foi executada neste ambiente e deve ser feita quando houver navegador visual disponível.
