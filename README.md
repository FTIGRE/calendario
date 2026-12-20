# Para ti

Página estática en React (Vite) para GitHub Pages: un calendario. Cada cajita se abre según la fecha del dispositivo. El 14 tiene el camino, el 15 una carta de orgullo, el 16 el mapa de lo que ya sabes de ella, el 17 el juego de encontrar su estrella, el 18 la sala de cine, el 19 el rasca y gana y el 20 la máquina de chicles; las demás esperan contenido en `src/calendar.js`.

## Personalizar

Edita `src/config.js`:

```js
export const site = {
  herName: "mi amor",
  fromName: "yo",
};
```

## Desarrollo

```bash
npm install
npm run dev
```

## Publicar en GitHub Pages

1. Crea un repositorio y súbelo.
2. En el repo: **Settings → Pages → Build and deployment → GitHub Actions**.
3. O despliega desde tu máquina:

```bash
npm run deploy
```

El `base` de Vite es `./`, así funciona tanto en `usuario.github.io` como en `usuario.github.io/nombre-del-repo`.
