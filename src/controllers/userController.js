import { sql } from "../config/database.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export const getUsers = async (req, res) => {
    try {
        const request = new sql.Request();

        const result = await request.query(`
            SELECT
            UserID,
            FullName,
            Email,
            Role,
            CreatedAt
            FROM dbo.Users
            ORDER BY UserID DESC
            `);
            res.status(200).json(result.recordset);
    } catch (error) {
        res.status(500).json({
            message: "Kullanıcılar getirilmedi.",
            error: error.message
        });
    }
};

export const createUser = async (req, res) => {
    try {
        const {FullName, Email, Password, Role} = req.body;

        if(!FullName || !Email || !Password) {
            return res.status(400).json({
                message: "Ad, e-posta ve şifre zorunludur."
            });
        }
        const PasswordHash = await bcrypt.hash(Password, 10);

        const request = new sql.Request();

        request.input("FullName", sql.NVarChar, FullName);
        request.input("Email", sql.NVarChar, Email);
        request.input("PasswordHash", sql.NVarChar, PasswordHash);
        request.input("Role", sql.NVarChar, Role || "User");

        const result = await request.query(`
            INSERT INTO dbo.Users
            (FullName, Email, PasswordHash, Role, CreatedAt)

            OUTPUT
            INSERTED.UserID,
            INSERTED.FullName,
            INSERTED.Email,
            INSERTED.Role,
            INSERTED.CreatedAt

            VALUES
            (@FullName, @Email, @PasswordHash, @Role, SYSDATETIME())
            `);

            res.status(201).json({
                message: "Kullanıcı başarıyla oluşturuldu.",
                user: result.recordset[0]
            });
    } catch (error){
        console.error("Kullanıcı ekleme hatası:", error);

        res.status(500).json({
            message: "Kullanıcı oluşturulamadı."
        });
    }
};

export const deleteUser = async (req, res) => {
    try {
        const userId = Number(req.params.id);

        if(!Number.isInteger(userId) || userId <= 0){
            return res.status(400).json({
                message: "Geçersiz kullanıcı ID."
            });
        }
        const request = new sql.Request();

        request.input("UserID", sql.Int, userId);

        const result = await request.query(`
            DELETE FROM dbo.Users
            OUTPUT
            DELETED.UserID,
            DELETED.FullName,
            DELETED.Email,
            DELETED.Role
            WHERE UserID = @UserID
            `);

            if(result.recordset.length === 0){
                return res.status(404).json({
                    message: "Kullanıcı bulunamadı."
                });
            }
            res.status(200).json({
                message: "Kullanıcı başarıyla silindi.",
                user: result.recordset[0]
            });
    } catch (error){
        console.error("Kullanıcı silme hatası:", error);

        res.status(500).json({
            message: "Kullanıcı silinemedi."
        });
    }
};

export const updateUser = async (req, res) => {
    try {
        const userId = Number(req.params.id);

        if(!Number.isInteger(userId) || userId <= 0) {
            return res.status(400).json({
                message: "Geçersiz kullanıcı ID."
            });
        }
        const { FullName, Email, Password, Role } = req.body;

        if(!FullName || !Email || !Role) {
            return res.status(400).json({
                message: "Ad, e-posta ve rol zorunludur."
            });
        }
        let PasswordHash = null;

        if (Password) {
            PasswordHash = await bcrypt.hash(Password, 10);
        }
        const request = new sql.Request();

        request.input("UserID", sql.Int, userId);
        request.input("FullName", sql.NVarChar, FullName);
        request.input("Email", sql.NVarChar, Email);
        request.input("Role", sql.NVarChar, Role);
        request.input("PasswordHash", sql.NVarChar, PasswordHash);

        const result = await request.query(`
            UPDATE dbo.Users
            SET
            FullName = @FullName,
            Email = @Email,
            Role = @Role,
            PasswordHash = COALESCE(@PasswordHash, PasswordHash)
            OUTPUT
            INSERTED.UserID,
            INSERTED.FullName,
            INSERTED.Email,
            INSERTED.Role,
            INSERTED.CreatedAt
            WHERE UserID = @UserID
            `);
            if(result.recordset.length === 0){
                return res.status(404).json({
                    message: "Kullanıcı bulunamadı."
                });
            }
            res.status(200).json({
                message: "Kullanıcı başarıyla güncellendi.",
                user: result.recordset[0]
            });
    } catch (error){
        console.error("Kullanıcı güncelleme hatası:", error);

        res.status(500).json({
            message: "Kullanıcı güncellenemedi."
        });
    }
};

export const loginUser = async (req, res) => {
    try {
        const { Email, Password } = req.body;

        if(!Email || !Password) {
            return res.status(400).json({
                message: "E-posta ve şifre zorunludur."
            });
        }
        const request = new sql.Request();
        
        request.input("Email", sql.NVarChar, Email);

        const result = await request.query(`
            SELECT UserID, FullName, Email, PasswordHash, Role
            FROM dbo.Users
            WHERE Email = @Email
            `);

            if(result.recordset.length === 0){
                return res.status(401).json({
                    message: "E-posta veya şifre hatalı."
                });
            }
            const user = result.recordset[0];

            const passwordMatch = await bcrypt.compare(
                Password,
                user.PasswordHash
            );
            if(!passwordMatch){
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
                { expiresIn: "1h"}
            );
            res.status(200).json({
                message: "Giriş başarılı.",
                token: token,
                user:{
                    UserID: user.UserID,
                    FullName: user.FullName,
                    Email: user.Email,
                    Role: user.Role
                }
            });
    } catch (error){
        console.error("Giriş hatası:", error);

        res.status(500).json({
            message: "Giriş yapılamadı."
        });
    }
};