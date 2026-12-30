# Portfólio audiovisual

Site estático (HTML/CSS/JS, sem build), bilíngue PT/EN, pronto para GitHub Pages.

Endereço: https://caiosoares.rec.br/. O arquivo `CNAME` liga o domínio ao GitHub Pages, não apague. No Registro.br, a zona DNS tem quatro linhas A (185.199.108.153, 185.199.109.153, 185.199.110.153 e 185.199.111.153) e `www` como CNAME de `caiorec.github.io`.

## Como editar
Todo o conteúdo fica em `js/data.js` (trabalhos, marcas, categorias, contatos).
Textos fixos nos dois idiomas ficam em `js/i18n.js`.
Os campos de cada trabalho estão explicados no topo desse arquivo.

- Logos das marcas: coloque em `assets/brands/` e informe `logo` em `brands`.
- Cores: no começo de `css/style.css` (`--red`, `--accent`, `--red-fade`, `--bg`, `--fg`).
- Capas: `assets/thumbs/` e `thumb` no trabalho.
- Vídeo de fundo da home: `reel` em `js/data.js`, arquivos em `assets/reel/` (horizontal para computador, vertical para celular, ambos sem som).
- Sobre mim: textos `about.*` em `js/i18n.js` e foto recortada (fundo transparente) em `assets/caio-recorte.webp`.
- Vídeos: YouTube (id), Instagram (link) ou arquivo local (`assets/videos/`).
- Vídeo local: MP4 H.264 + AAC de até 1080×1920, com `-crf 23 -maxrate 3000k -bufsize 6000k -movflags +faststart` no ffmpeg. Cada arquivo precisa ficar abaixo de 100 MB (o ideal é abaixo de 50 MB) e o site inteiro abaixo de 1 GB, que são os limites do GitHub. A capa fica em `assets/thumbs/`, com 720 px de largura.

Ao mudar algo em `css/` ou `js/`, troque o número depois de `?v=` nos três arquivos `.html`: é o que faz o navegador de quem já visitou o site buscar a versão nova.

## Ver localmente
`python3 -m http.server` na raiz e abrir http://localhost:8000
