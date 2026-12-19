import express from "express";
import router from "./routes/routes.js";
import cookieParser from "cookie-parser";
import fileUpload from "express-fileupload";
import os from "node:os";
import cors from "cors"

const app = express();
// Middleware
const allowedOrigins = [
  "http://localhost:5173",
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);

app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));

app.use(
  fileUpload({
    useTempFiles: true,
    tempFileDir: os.tmpdir(),
  }),
);


//routes
app.use("/api/v1", router);

// Health-check route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "EdTech Platform API is running",
  });
});

export default app;
