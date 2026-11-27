# Armazém 07 — Controle de estoque

Uma aplicação leve para registrar materiais, acompanhar saldos e organizar reposições em pequenas operações, oficinas ou almoxarifados.

## Visão do produto

O Armazém 07 foi concebido como um **registro operacional de materiais**, e não como um dashboard administrativo genérico. A interface usa linguagem visual inspirada em fichas técnicas e sinalização industrial: papel mineral, tinta verde-escura, laranja de segurança, tipografia condensada para hierarquia e monoespaçada para códigos e metadados.

### Funcionalidades

- Cadastro e edição de materiais com SKU, categoria, localização, saldo, estoque mínimo e custo unitário.
- Registro de entradas e saídas, impedindo saldo negativo.
- Busca por nome, código, categoria ou localização.
- Filtros por categoria, itens que precisam de reposição e itens esgotados.
- Indicadores de quantidade, unidades, valor estimado em estoque e alertas.
- Histórico local das movimentações recentes.
- Exportação do inventário filtrado para CSV compatível com planilhas.
- Dados de demonstração e opção para restaurá-los.
- Layout responsivo e controles acessíveis por teclado.

## Tecnologias

- HTML5 semântico
- CSS3 responsivo
- JavaScript (ES modules)
- localStorage para persistência no navegador
- Node.js Test Runner para testes da lógica de domínio

Não há dependências externas de JavaScript. As fontes DM Sans, DM Mono e Barlow Condensed são carregadas do Google Fonts; famílias de sistema alternativas são declaradas no CSS.

## Executar localmente

Requisito: Node.js 20 ou superior.

~~~bash
npm test
npx serve .
~~~

Abra o endereço local informado pelo servidor. Também é possível usar a extensão Live Server do VS Code.

> A aplicação é client-side. Os dados ficam no localStorage do navegador em uso; não existe servidor, autenticação, sincronização entre dispositivos ou backup automático. Use a exportação CSV para guardar uma cópia externa.

## Testes

A suíte usa node:test e cobre criação/validação de materiais, normalização de SKU, entradas e saídas, bloqueio de saldo negativo, filtros, indicadores e exportação CSV. Execute com npm test.

## Estrutura

~~~text
.
├── index.html
├── styles.css
├── src/
│   ├── app.js
│   └── inventory.js
├── tests/
│   └── inventory.test.js
├── package.json
├── README.md
└── LICENSE
~~~

## Licença

MIT. Consulte LICENSE.

---

# Armazém 07 — Inventory control

A lightweight inventory app for recording materials, tracking stock levels and organizing replenishment for small operations, workshops or storerooms.

## Product overview

Armazém 07 is designed as an **operational material register**, not as another generic admin dashboard. Its visual language draws from technical stock cards and industrial wayfinding: mineral paper, deep green ink, safety orange, condensed display typography and monospaced codes and metadata.

### Features

- Create and edit items with SKU, category, location, quantity, reorder threshold and unit cost.
- Record stock-ins and stock-outs while preventing negative balances.
- Search by item name, SKU, category or location.
- Filter by category, low-stock items and out-of-stock items.
- Inventory quantity, units, estimated stock value and alert indicators.
- Local history of recent stock movements.
- Export the filtered inventory as spreadsheet-friendly CSV.
- Demo data with a restore option.
- Responsive layout and keyboard-accessible controls.

## Stack

HTML5, CSS3, vanilla JavaScript ES modules, browser localStorage, and Node.js Test Runner. There are no JavaScript runtime dependencies.

## Run locally

Requirement: Node.js 20 or newer.

~~~bash
npm test
npx serve .
~~~

Open the local URL printed by the server. VS Code Live Server can also be used.

> This is a client-side demo. Data is stored in the current browser's localStorage; there is no backend, authentication, cross-device sync or automatic backup. Export CSV to keep an external copy.

## Tests

The node:test suite covers item creation and validation, SKU normalization, stock adjustments, negative-balance protection, filtering, summary calculations and CSV export. Run it with npm test.

## License

MIT. See LICENSE.
