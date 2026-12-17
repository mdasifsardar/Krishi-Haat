import "dotenv/config";
import app from "./app.js";
import { connectToMongoDB } from "./config/db.js";

const port = Number(process.env.PORT) || 5000;

try {
  await connectToMongoDB();
  app.listen(port, () => {
    console.log(`KrishiHaat API listening on port ${port}`);
  });
} catch (error) {
  console.error("Server startup failed:", error.message);
  process.exit(1);
}
