import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const sql = require("mssql/msnodesqlv8");

import dotenv from "dotenv";

dotenv.config();

const config = {
   server: "localhost",
   database: "AdliBilisimDB",

   driver: "ODBC Driver 18 for SQL Server",
   
   options: {
    instanceName: "SQLEXPRESS",
    trustedConnection: true,
    trustServerCertificate: true
   }
};

const connectDB = async () => {
    try {
        await sql.connect(config);
        console.log("SQL Server bağlantısı başarılı!");
    } catch (error) {
        console.error("HATA MESAJI: ", error.message);
        console.error("ORİJİNAL HATA:", error.originalError);
    }
};

export { sql, connectDB };