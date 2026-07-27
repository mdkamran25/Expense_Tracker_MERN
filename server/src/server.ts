import "dotenv/config";
import { createApp } from "./app.js";
import { connectDB } from "./config/db.js";

const PORT = Number(process.env.PORT ?? 5000);

connectDB()
  .then(() => {
    const app = createApp();
    app.listen(PORT, () => {
      console.log(`Expense Tracker API listening on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Failed to start server:", err);
    process.exit(1);
  });
