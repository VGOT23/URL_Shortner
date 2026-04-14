const express = require("express");
const helmet = require("helmet");
const morgan = require("morgan");
const { apiRateLimiter } = require("./middleware/rateLimiter");
const urlRoutes = require("./routes/url.routes");
const redirectRoutes = require("./routes/redirect.routes");
const notFound = require("./middleware/notFound");
const errorHandler = require("./middleware/errorHandler");

const app = express();

app.use(helmet());
app.use(morgan("combined"));
app.use(express.json({ limit: "100kb" }));
app.use(apiRateLimiter);

app.get("/health", (req, res) => {
  res.status(200).json({ success: true, message: "Service is healthy." });
});

app.use("/api", urlRoutes);
app.use("/", redirectRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
