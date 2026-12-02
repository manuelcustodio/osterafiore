# Osteria Fiore

Sitio premium del restaurante Osteria Fiore (Santo Domingo): menú, pedidos con pago simulado, reservas y consulta de órdenes.

Stack: **Node.js + Express + LibSQL (SQLite/Turso)** · listo para **Vercel desde GitHub**.

---

## Desarrollo local

### Requisitos

- Node.js 18+

```bash
node -v
npm -v
```

### Arranque

```bash
cd osteriafiore-mvp
npm install --registry https://registry.npmjs.org/
npm start
```

Abre **http://localhost:3000**

En local usa un archivo SQLite en `db/osteriafiore.db` (se crea solo).

```bash
npm run init-db   # opcional: recrear BD local limpia
```

---

## Desplegar en Vercel desde GitHub

Vercel no persiste bien un `.db` en disco. Por eso en producción usamos **Turso** (SQLite en la nube, plan gratis).

### 1. Sube el proyecto a GitHub

Desde esta carpeta (`osteriafiore-mvp` debe ser la **raíz** del repo):

```bash
git init
git add .
git commit -m "Osteria Fiore listo para Vercel"
gh repo create osteriafiore --public --source=. --remote=origin --push
```

O crea el repo vacío en GitHub y:

```bash
git remote add origin https://github.com/TU_USUARIO/osteriafiore.git
git branch -M main
git push -u origin main
```

### 2. Crea una base de datos en Turso (gratis)

1. Entra a [https://turso.tech](https://turso.tech) y crea cuenta.
2. Instala la CLI (opcional) o usa el dashboard.
3. Crea una base, por ejemplo `osteriafiore`.
4. Copia:
   - **Database URL** → `TURSO_DATABASE_URL` (empieza con `libsql://`)
   - **Auth Token** → `TURSO_AUTH_TOKEN`

Con CLI:

```bash
turso db create osteriafiore
turso db show osteriafiore --url
turso db tokens create osteriafiore
```

### 3. Importa el proyecto en Vercel

1. [vercel.com](https://vercel.com) → **Add New Project**
2. Importa el repo de GitHub
3. Framework Preset: **Other**
4. Root Directory: deja vacío (este repo ya es la raíz)
5. Build Command: vacío / sin build
6. Output Directory: vacío
7. Install Command: `npm install`

### 4. Variables de entorno en Vercel

**Project → Settings → Environment Variables**

| Name | Value |
|------|--------|
| `TURSO_DATABASE_URL` | `libsql://...` |
| `TURSO_AUTH_TOKEN` | tu token |

Márcalas para Production (y Preview si quieres).

### 5. Deploy

Haz **Deploy**. Al primer request la app crea tablas y carga el menú sola.

URL típica: `https://tu-proyecto.vercel.app`

### 6. Actualizaciones

Cada `git push` a `main` vuelve a desplegar automáticamente.

---

## Pago de prueba (demo)

| Resultado | Tarjeta |
|-----------|---------|
| Aprobado | `4242 4242 4242 4242` |
| Rechazado | `4000 0000 0000 0000` |

No hay cobros reales.

---

## Estructura

```text
osteriafiore-mvp/
├── api/index.js          ← entrada Vercel
├── vercel.json
├── servidor.js           ← Express (local + Vercel)
├── db/
│   ├── cliente.js        ← LibSQL / Turso
│   ├── semilla.js
│   └── inicializar.js
├── public/               ← frontend
├── .env.example
└── package.json
```

---

## Problemas frecuentes

**Menú vacío / error de BD en Vercel**  
Faltan `TURSO_DATABASE_URL` y `TURSO_AUTH_TOKEN`. Guárdalas y redespliega.

**`npm install` falla por registro privado**  
```bash
npm install --registry https://registry.npmjs.org/
```

**Abres index.html a doble clic**  
No funciona con la API. Usa `npm start` o la URL de Vercel.

**Root Directory incorrecto**  
Si subiste la carpeta padre del monorepo, en Vercel pon Root Directory = `osteriafiore-mvp`.
