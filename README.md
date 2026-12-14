# EKUMI · Ilha de Moçambique

Protótipo 0.1 para navegador e Windows. Um jogador, em português e inglês. Sem conta, compras reais, telemetria ou servidor de partidas.

## Jogar

Serve a pasta dist como conteúdo estático em HTTPS ou localhost. Para testar localmente, usa `python -m http.server 8123 --directory dist --bind 127.0.0.1` e abre http://127.0.0.1:8123. Requer WebGL. A primeira visita em linha permite guardar os recursos para utilização offline.

WASD ou setas para andar, Shift para correr, arrastar para orientar a câmara, roda do rato para aproximar, E para interagir, I para a mochila, M para o mapa, B para construir, R para rodar, Z para desfazer e Esc para sair do modo ou fazer pausa. No ecrã táctil, usa o comando virtual e os botões.

Fala com a Amina no cais, leva os dois cestos até ao toldo amarelo e compra as peças na oficina. No talhão escolhe o centro da casa, monta as seis peças e entra pela porta. Visita a fortaleza para receber uma cor de porta.

## Progresso local

Três partidas por perfil. Gravação automática nas transições e a cada minuto, e gravação manual na pausa. IndexedDB no navegador, com alternativa localStorage se não abrir, e SQLite na aplicação Windows. Usa Partidas → Exportar e Importar para transferir um ficheiro JSON. Limpar os dados do navegador ou mudar de perfil pode tornar as partidas indisponíveis. Guarda uma cópia.

## Compilar e verificar

- Node.js 24, `node build.mjs` gera o JS a partir de src e actualiza a versão da cache. Three.js r160 está incluído em dist com a respectiva licença. Sem pedidos a CDN.
- Com Playwright e o Chromium instalados, `node tests/check.cjs` serve localmente e percorre a missão, gravação, importação, troca de idioma, recuperação offline e fortaleza. CHROME_EXE pode indicar um Chromium já instalado.
- Windows x64 com Rust, MSVC e WebView2, `cd desktop` e `cargo build --release --locked`. O binário inclui os recursos de dist.
- O protótipo contém uma interpretação livre de um bairro, com casas modulares. O interior da casa, o resto do país, as contas, a sincronização e o multijogador ficam para etapas posteriores.
