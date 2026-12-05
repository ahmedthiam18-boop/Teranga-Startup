// Plesk/Passenger startup file. CommonJS is intentional for Passenger loaders.
const { existsSync } = require("node:fs");
const { join } = require("node:path");
const { pathToFileURL } = require("node:url");

process.chdir(__dirname);

// Node >=22 loads an optional local .env without overriding Plesk variables.
// No values are logged; environment files must remain outside Git/public roots.
const envPath = join(__dirname, ".env");
if (existsSync(envPath)) {
  process.loadEnvFile(envPath);
}

const serverPath = join(__dirname, ".output", "server", "index.mjs");
if (!existsSync(serverPath)) {
  console.error("Serveur Node.js absent : exécutez npm run build:plesk avant le démarrage.");
  process.exitCode = 1;
} else {
  import(pathToFileURL(serverPath).href).catch(() => {
    console.error(
      "Impossible de démarrer TERANGA STARTUP : consultez les journaux privés du serveur.",
    );
    process.exitCode = 1;
  });
}
