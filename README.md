# BabyShower-Regalos

Aplicacion web completa para gestionar la lista de regalos de un Baby Shower. Incluye frontend en HTML, CSS y JavaScript Vanilla, backend en Node.js con Express, base de datos MongoDB Atlas con Mongoose, reservas con cupos multiples y seed automatico desde un unico archivo de configuracion.

## Estructura

```text
client/
  index.html
  style.css
  script.js
  site-config.json
  assets/
    banner.jpg
    regalos/
server/
  server.js
  package.json
  routes/
  controllers/
  models/
  config/
  seed/
  .env.example
README.md
```

## Requisitos

- Node.js 18 o superior.
- Una base de datos en MongoDB Atlas.
- Git, si vas a subir el proyecto a GitHub.

## Instalacion

1. Entra a la carpeta del backend:

```bash
cd server
```

2. Instala dependencias:

```bash
npm install
```

3. Crea el archivo `.env` a partir del ejemplo:

```bash
cp .env.example .env
```

En Windows tambien puedes copiar `server/.env.example` y renombrarlo como `server/.env`.

4. Edita `server/.env`:

```env
MONGO_URI=mongodb+srv://USUARIO:CONTRASENA@cluster.mongodb.net/babyshower-regalos?retryWrites=true&w=majority
PORT=5000
CLIENT_ORIGIN=http://localhost:5000
```

Nunca subas `.env` a GitHub. El proyecto ya incluye `.gitignore` para evitarlo.

## Ejecutar el proyecto

Desde `server/`:

```bash
npm run dev
```

O en modo normal:

```bash
npm start
```

Abre:

```text
http://localhost:5000
```

El backend sirve automaticamente el frontend de `client/`, por eso no necesitas un servidor adicional para desarrollo local.

## API

Base local:

```text
http://localhost:5000/api
```

Endpoints incluidos:

- `GET /api/gifts`
- `GET /api/gifts/:id`
- `POST /api/gifts/reservar/:id`
- `GET /api/health`

Ejemplo de reserva:

```json
{
  "reservadoPor": "Nombre de la persona"
}
```

## Configuracion editable

Todo lo administrable esta en:

```text
client/site-config.json
```

Desde ese archivo puedes cambiar:

- textos del hero;
- texto del boton principal;
- titulo y descripcion de la lista;
- textos de botones, mensajes y etiquetas;
- imagen del banner;
- nombres de regalos;
- imagenes de regalos;
- descripciones;
- links de ejemplo;
- cantidad de cupos.

El backend lee ese mismo archivo al iniciar y sincroniza los regalos en MongoDB. Si ya existen reservas, conserva `reservadoPor`, `reservados` y recalcula el estado segun los cupos.

## Cambiar imagenes

Banner:

```text
client/assets/banner.jpg
```

Regalos:

```text
client/assets/regalos/
```

Puedes reemplazar cualquier imagen manteniendo el mismo nombre del archivo. Por ejemplo:

```text
client/assets/regalos/esterilizador.jpg
```

Si prefieres usar otro nombre, cambia el campo `imagen` del regalo en `client/site-config.json`.

## Cambiar textos y enlaces

Edita `client/site-config.json`.

Ejemplo:

```json
{
  "slug": "esterilizador",
  "nombre": "Esterilizador",
  "imagen": "assets/regalos/esterilizador.jpg",
  "descripcion": "Esterilizador para teteros.",
  "linkEjemplo": "https://example.com",
  "cupos": 1
}
```

Despues reinicia el servidor para que el backend sincronice los cambios con MongoDB.

## Agregar un regalo

Agrega un nuevo objeto al arreglo `gifts` en `client/site-config.json`:

```json
{
  "slug": "nuevo-regalo",
  "nombre": "Nuevo regalo",
  "imagen": "assets/regalos/nuevo-regalo.jpg",
  "descripcion": "Descripcion del regalo.",
  "linkEjemplo": "",
  "cupos": 1
}
```

Luego agrega la imagen en:

```text
client/assets/regalos/nuevo-regalo.jpg
```

Reinicia el backend. El seed detectara el nuevo `slug` y lo insertara.

## Modificar cupos

En `client/site-config.json`, cambia:

```json
"cupos": 2
```

Los regalos con varios cupos seguiran disponibles mientras `reservados` sea menor que `cupos`. Cuando `reservados == cupos`, la tarjeta muestra `COMPLETADO` y bloquea nuevas reservas.

## Como funciona el seed

Al iniciar el servidor:

1. Se conecta usando `process.env.MONGO_URI`.
2. Lee `client/site-config.json`.
3. Inserta regalos nuevos si no existen.
4. Sincroniza nombre, imagen, descripcion, link y cupos de regalos existentes.
5. Conserva las reservas ya realizadas.

## Variables de entorno

El backend usa:

- `process.env.MONGO_URI`
- `process.env.PORT`
- `process.env.CLIENT_ORIGIN`

`CLIENT_ORIGIN` puede quedar como `http://localhost:5000` si frontend y backend viven juntos. Si despliegas el frontend separado, coloca ahi la URL publica del frontend.

## Desplegar en Render

Opcion sencilla: frontend y backend juntos en un Web Service.

1. Sube el repositorio a GitHub.
2. En Render crea un nuevo `Web Service`.
3. Conecta tu repositorio.
4. Configura:
   - Root Directory: `server`
   - Build Command: `npm install`
   - Start Command: `npm start`
5. Agrega variables de entorno:
   - `MONGO_URI`
   - `CLIENT_ORIGIN` con la URL de Render o `*` durante pruebas.
6. Render asigna `PORT` automaticamente.

La app quedara disponible en la URL publica del servicio.

## Desplegar frontend y backend por separado

Backend:

1. Despliega `server/` como servicio Node.js.
2. Agrega `MONGO_URI`.
3. Agrega `CLIENT_ORIGIN` con la URL del frontend.

Frontend:

1. Despliega `client/` como sitio estatico.
2. En `client/site-config.json`, cambia:

```json
"apiBaseUrl": "https://tu-backend.onrender.com"
```

3. Haz commit y publica de nuevo.

## Subir a GitHub

Desde la raiz del proyecto:

```bash
git init
git add .
git commit -m "Crear aplicacion de regalos baby shower"
git branch -M main
git remote add origin https://github.com/TU-USUARIO/TU-REPO.git
git push -u origin main
```

Confirma antes que `server/.env` no este incluido en el commit.

## Buenas practicas incluidas

- Credenciales fuera del codigo.
- Seed editable desde JSON.
- Separacion por rutas, controladores, modelos, configuracion y seed.
- Validacion de nombre vacio o solo espacios.
- Bloqueo de reservas cuando el regalo ya no tiene cupos.
- Soporte para multiples cupos por regalo.
- Diseno responsive para computador y celulares.
- Imagenes iniciales reemplazables.
