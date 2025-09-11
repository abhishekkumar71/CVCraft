require("dotenv").config();
const express = require("express");
const app = express();
const mongoose = require("mongoose");
const cookieParser = require("cookie-parser");

const cors = require("cors");
const PORT = process.env.PORT || 8080;
const db_Url = process.env.MONGO_URL;
const userRouter = require("./src/routes/userRouter");
const resumeRouter = require("./src/routes/resumeRouter");
const uploadRouter = require("./src/routes/uploadRouter");
app.use(express.json());
app.use(cookieParser());
app.use(
  cors({
    origin: ["http://localhost:5173", "https://cv-craft-umber.vercel.app/"],
    methods: ["GET", "POST", "DELETE", "PUT"],
    credentials: true,
  })
);
app.use(express.urlencoded({ extended: true }));
app.use("/api/upload", uploadRouter);
app.use("/resumes", resumeRouter);
app.use("/", userRouter);

mongoose
  .connect(db_Url)
  .then(() => {
    console.log("DB connected");
    app.listen(PORT, () => {
      console.log(` Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("DB connection failed", err);
  });
