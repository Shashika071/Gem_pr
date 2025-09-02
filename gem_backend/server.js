import AdminRouter from "./routers/adminRoutes.js";
import AnalyticsRouter from "./routers/analyticsRoutes.js";
import AuthRouter from "./routers/authRoutes.js";
import CategoryRoutes from "./routers/categoryRoutes.js";
import ProductRoutes from "./routers/productRoutes.js";
import cartRoutes from "./routers/cartRoutes.js";
import connectDB from "./config/db.js";
import contactRoutes from "./routers/contactRoutes.js";
import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import fs from "fs";
import orderRoutes from "./routers/orderRoutes.js";
import swaggerUi from "swagger-ui-express";

// Import the new routes and middleware




const swaggerDocument = JSON.parse(fs.readFileSync("./swagger-output.json", "utf-8"));

dotenv.config();

const app = express();
const PORT = process.env.PORT || 8000;

app.use(express.json());
app.use(cors({
  origin: true,
  methods: ['GET','POST','PUT','PATCH','DELETE','OPTIONS'],
  allowedHeaders: ['Content-Type','Authorization','token','x-auth-token'],
  exposedHeaders: ['token','x-auth-token'],
  credentials: true
}));


// MongoDB
connectDB();

// Create uploads directory if it doesn't exist
const dir = './uploads';
if (!fs.existsSync(dir)) {
  fs.mkdirSync(dir);
}

// Serve uploaded images statically
app.use('/uploads', express.static('uploads'));

// Swagger
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Routes
app.use('/api/cart', cartRoutes);
app.use("/api/admin", AdminRouter);
app.use("/api/user", AuthRouter);
app.use('/api', contactRoutes);
app.use('/api/analytics', AnalyticsRouter);
app.use("/api", orderRoutes);

// New routes for product and category management
app.use("/api",ProductRoutes);
app.use("/api",CategoryRoutes);

// Health check endpoint
app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Server is running successfully",
    timestamp: new Date().toISOString()
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
  console.log(`📑 Swagger docs: http://localhost:${PORT}/api-docs`);
});