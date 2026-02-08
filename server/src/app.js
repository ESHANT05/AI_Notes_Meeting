const express = require("express");
const cors = require("cors");
const routes = require("./routes");

const app = express();

/* ---------- Global Middleware ---------- */
app.use(cors());
app.use(express.json());

/* ---------- Health Check ---------- */
app.get("/health", (req, res) => {
  res.json({
    status: "OK",
    message: "AI Second Brain backend is running",
  });
});

/* ---------- Routes ---------- */
app.use(routes);

module.exports = app;
