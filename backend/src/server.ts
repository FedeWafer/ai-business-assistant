import "dotenv/config";
import app from "./app.js";
import { pool } from "./config/database.js";

const PORT = Number(process.env.PORT) || 5000;

async function startServer() {
  try {
    await pool.query("SELECT 1");

    const server = app.listen(PORT, () => {
      console.log(`AI Business Assistant API: http://localhost:${PORT}`);
    });

    server.on("error", (error) => {
      console.error("Impossibile avviare il server", error);
      process.exit(1);
    });
  } catch (error) {
    console.error("Impossibile avviare il server", error);
    process.exit(1);
  }
}

void startServer();