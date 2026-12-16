// Passenger (cPanel "Setup Node.js App") startup file: loads the Nitro ESM server.
const path = require("path");

const outputEntry = path.join(__dirname, ".output", "server", "index.mjs");

import(outputEntry).catch((error) => {
  console.error("Failed to start TanStack Start:", error);
  process.exit(1);
});
