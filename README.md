# BouladoS — site

Landing page de BouladoS (Roblox 3D Environment Artist). Fontes de verdade: `../specs/site.md`, `../specs/design.md` e `../memoria.md`.

Stack: Next.js 16.4 (App Router, `output: "export"`), React 19, TypeScript, CSS Modules + tokens em `src/app/globals.css`, Three.js via @react-three/fiber (brasas do hero), GSAP + ScrollTrigger e Lenis.

## Comandos

```bash
npm install
npm run dev          # desenvolvimento em http://localhost:3000
npm run build        # gera o site estático em out/
npm run lint
```

Para o Open Graph usar o domínio certo, defina `NEXT_PUBLIC_SITE_URL` no build (ex.: `NEXT_PUBLIC_SITE_URL=https://seudominio.com npm run build`).

## Mídias

Os originais ficam fora do projeto (`../referenciastrabalhos`, `../referenciasImagens`, `../BouladoSStudio/assets`) e **nunca** são publicados. As versões web são geradas por:

```bash
node scripts/media.mjs              # imagens AVIF/WebP + vídeos (ffmpeg) + ícones + OG
node scripts/media.mjs --skip-video # só imagens
```

O script escreve em `public/media/`, atualiza o manifesto `src/data/media.json` (dimensões e larguras) e gera `src/app/icon.png`, `apple-icon.png` e `opengraph-image.png`. Requer `ffmpeg` no PATH.

## Conteúdo

- Textos de interface (EN/PT): `src/content/copy.ts`. Toda chave precisa existir nos dois idiomas.
- Números, jogos, peças e ferramentas: `src/content/data.ts`.
- Links e Discord: `src/content/links.ts`.

Para adicionar uma peça: inclua o arquivo original na lista do `scripts/media.mjs`, rode o script e adicione o item em `works` (`data.ts`). Nenhum número ou crédito entra sem estar antes em `specs/site.md` §4.
