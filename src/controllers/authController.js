import { sql } from "../config/database.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export const register = async (req, res) => {
    try{
        const { FullName, Email, Password } = req.body;

        if(!FullName || !Email || !Password){
            return res.status(400).json({
                message: "Tüm alanlar zorunludur."
            });
        }
        const hashedPassword = await bcrypt.hash(Password, 10);

        const request = new sql.Request();

        request.input("FullName", sql.NVarChar(100), FullName);
        request.input("Email", sql.NVarChar(150), Email);
        request.input("PasswordHash", sql.NVarChar(255), hashedPassword);
        request.input("Role", sql.NVarChar(30), "User");

        const result = await request.query(`
            INSERT INTO dbo.Users
            (FullName, Email, PasswordHash, Role)
            OUTPUT INSERTED.UserID, INSERTED.FullName, INSERTED.Email
            VALUES
            (@FullName, @Email, @PasswordHash, @Role)
            `);

            res.status(201).json({
                message: "Kullanıcı başarıyla oluşturuldu.",
                user: result.recordset[0]
            });
    } catch (error){
        res.status(500).json({
            message: "Kullanıcı oluşturulamadı.",
            error: error.message
        });
    }
};

export const login = async (req, res) => {
    try{
        const { Email, Password } = req.body;

        if(!Email || !Password){
            return res.status(400).json({
                message: "E-posta ve şifre zorunludur."
            });
        }

        const request = new sql.Request();

        request.input("Email", sql.NVarChar(150), Email);

        const result = await request.query(`
            SELECT *
            FROM dbo.Users
            WHERE Email = @Email
            `);

            if(result.recordset.length === 0){
                return res.status(401).json({
                    message: "E-posta veya şifre hatalı."
                });
            }

            const user = result.recordset[0];

            const isMatch = await bcrypt.compare(
                Password,
                user.PasswordHash
            );

            if(!isMatch){
                return res.status(401).json({
                    message: "E-posta veya şifre hatalı."
                });
            }

            const token = jwt.sign(
                {
                    UserID: user.UserID,
                    Role: user.Role
                },
                process.env.JWT_SECRET,
                { expiresIn: "1d" }
            );

            res.status(200).json({
                message: "Giriş başarılı.",
                token,
                user: {
                    UserID: user.UserID,
                    FullName: user.FullName,
                    Email: user.Email,
                    Role: user.Role
                }
            });
    } catch (error){
        res.status(500).json({
            message: "Giriş yapılamadı.",
            error: error.message
        });
    }
};