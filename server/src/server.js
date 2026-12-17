import "dotenv/config";
import app from "./app.js";

const port = Number(process.env.PORT) || 5000;

try {
  app.listen(port, () => {
    console.log(`KrishiHaat API listening on port ${port}`);
  });
} catch (error) {
  console.error("Server startup failed:", error.message);
  process.exit(1);
}
