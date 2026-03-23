const express = require("express");
const cors = require("cors");
const morgan = require('morgan');
const userRoutes = require("./routes/userRoutes");
const courseRoutes = require("./routes/courseRoutes");
const authRoutes = require("./routes/authRoutes");
const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.get("/", (_req, res) => {
  res.json({ message: "Course API is running" });
});

app.use("/api/users", userRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/auth", authRoutes);
module.exports = app;
