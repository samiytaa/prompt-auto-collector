import express from "express";
import { exec } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
const port = Number(process.env.PORT || process.env.APP_PORT || 48273);
const distPath = path.join(__dirname, "dist");

app.use(express.static(distPath));

app.get("*", (_request, response) => {
  response.sendFile(path.join(distPath, "index.html"));
});

app.listen(port, () => {
  const url = `http://127.0.0.1:${port}`;
  console.log(`App is running at ${url}`);
  exec(`start "" "${url}"`);
});
