import app from "./app.js";
import { connectToMongoDB } from "./config/db.js";

const port = Number(process.env.PORT) || 5000;

try {
  await connectToMongoDB();
  const server = app.listen(port, () => {
    console.log(`KrishiHaat API listening on port ${port}`);
  });

  server.on("error", (error) => {
    if (error.code === "EADDRINUSE") {
      console.error(
        `Port ${port} is already in use. Stop the other server using this port, or set PORT to a free port before starting.`,
      );
    } else {
      console.error("Server failed to start:", error.message);
    }
    process.exitCode = 1;
  });
} catch (error) {
  console.error("Server startup failed:", error.message);
  process.exit(1);
}
