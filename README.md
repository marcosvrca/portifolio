# Portfólio — Marcos Vinicius

Site pessoal de **Marcos Vinicius** (Palmas-TO): apresentação, stacks, projetos e linha do tempo no GitHub.

**Ao vivo:** [https://marcosvrca.github.io/portifolio/](https://marcosvrca.github.io/portifolio/)

## Conteúdo

- Hero, navegação e contato
- Destaque da mvGrafix, com a galeria de prints
- Projetos com filtro por Web, Sistemas e Dados & BI
- Stacks, formação e linha do tempo no GitHub

## Como visualizar

O site é estático. Os caminhos são relativos, então funcionam na raiz do repositório e no GitHub Pages em `/portifolio/`, sem etapa de build.

Na pasta do projeto:

```bash
python3 -m http.server 4173
```

Abra [http://localhost:4173/](http://localhost:4173/).

No GitHub Pages, publique a branch `main` a partir da raiz do repositório (não é preciso GitHub Actions).

```
assets/    imagens, ícones e CSS
index.html página principal
script/    JavaScript do site
```
