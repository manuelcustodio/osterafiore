/**
 * Recrea / prepara la base de datos local.
 * En producción (Turso) el esquema se crea solo al primer request.
 *
 * Uso: npm run init-db
 */

const fs = require("fs");
const path = require("path");
const { asegurarEsquema } = require("./cliente");

async function main() {
  const ruta = path.join(__dirname, "osteriafiore.db");

  // Solo borramos el archivo local (no aplica a Turso remoto).
  if (!process.env.TURSO_DATABASE_URL && fs.existsSync(ruta)) {
    fs.unlinkSync(ruta);
    console.log("Base de datos local anterior eliminada.");
  }

  await asegurarEsquema();
  console.log("Esquema listo.");
  if (process.env.TURSO_DATABASE_URL) {
    console.log("Usando Turso:", process.env.TURSO_DATABASE_URL);
  } else {
    console.log("Archivo local:", ruta);
  }
}

main().catch(function (error) {
  console.error(error);
  process.exit(1);
});
