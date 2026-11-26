# Folha

Gestão de tempo em papel: **Prioritizar** (3 coisas por dia), **Planear** (a semana) e **Proteger** (blocos fixos de tempo).
HTML, CSS e JavaScript vanilla, sem dependências nem build. Dados guardados no `localStorage` do navegador.
Cada tarefa, objetivo e bloco pode ter uma categoria: Família, Trabalho, Educação, Amigos, Espiritualidade, Lazer ou Saúde. Em Planear, o "Equilíbrio da semana" mostra quanto cada uma recebeu.

## Estrutura
- `index.html`: página
- `css/style.css`: folha pautada e temas claro/escuro
- `js/app.js`: lógica e armazenamento
- `manifest.webmanifest` e `sw.js`: instalação (PWA) e funcionamento offline
- `icons/`: ícones

## Testar localmente
O service worker só funciona em `localhost` ou HTTPS, não em `file://`:

    cd folha-app
    python3 -m http.server 8000

Abra http://localhost:8000

## Publicar
Envie a pasta para qualquer alojamento HTTPS estático (GitHub Pages, Netlify, Cloudflare Pages ou o seu servidor). Os caminhos são relativos, por isso também funciona numa subpasta.

## Instalar no telemóvel
- Android (Chrome): menu ⋮ > Instalar aplicação
- iPhone (Safari): Partilhar > Adicionar ao ecrã principal

## Dados
Ficam só no navegador onde usa a app. Em Proteger > Cópia de segurança, use **Exportar** de vez em quando e guarde o texto num lugar seguro. Ao mudar de telemóvel, use **Importar**.

## Atualizar
Depois de alterar ficheiros, mude `V` em `sw.js` (por exemplo, `folha-v2`) para os utilizadores receberem a nova versão.
