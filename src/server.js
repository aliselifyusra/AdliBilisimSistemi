import express from "express";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";
import { connectDB } from "./config/database.js";
import evidenceRoutes from "./routes/evidenceRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import authRoutes from "./routes/authRoutes.js";

dotenv.config();

const app = express();

app.use(express.json());
app.use(express.static("public"));
app.use(helmet());
app.use(cors());
app.use("/api/auth", authRoutes);

app.use((req, res, next) => {
    console.log("GELEN İSTEK:", req.method, req.originalUrl);
    next();
});

app.use("/api/evidence", evidenceRoutes);
app.use("/api/users", userRoutes);
console.log("USER ROUTES YÜKLENDİ");

app.get("/", (reg, res) => {
    res.status(200).send(
        "Adli Bilisim Dijital Delil Yönetim Sistemi"
    );
});

app.get("/api/health", (reg, res) => {
    res.status(200).json({
        success: true,
        message:"Backend sunucusu calisiyor!",
        system:"Adli Bilisim Sistemi",
        status:"Active"
    });
});

const PORT = process.env.PORT || 3000;

const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`Sunucu http://localhost:${PORT} adresinde çalışıyor.`);
        });
    } catch (error){
        console.error("Sunucu başlatılamadı:", error);
    }
};

startServer();