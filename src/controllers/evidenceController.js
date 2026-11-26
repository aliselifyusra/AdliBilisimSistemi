import { sql } from "../config/database.js";
import fs from "fs";
import crypto from "crypto";
import path from "path";

const logEvidenceAction = async (EvidenceID, ActionType, Details) => {
    const request = new sql.Request();

    request.input("EvidenceID", sql.INT, EvidenceID);
    request.input("ActionType", sql.NVarChar(50), ActionType);
    request.input("Details", sql.NVarChar(500), Details);

    await request.query(`
        INSERT INTO dbo.EvidenceAuditLogs
        (EvidenceID, ActionType, Details)
        VALUES
        (@EvidenceID, @ActionType, @Details)
        `);
};

export const getEvidence = async (req, res) => {
    try {
        const request = new sql.Request();

        const {
            EvidenceNumber,
            EvidenceName,
            EvidenceType,
            Status
        } = req.query;

        let conditions = [];

        if (EvidenceNumber){
            request.input("EvidenceNumber", sql.NVarChar(50), `%${EvidenceNumber}%`);
            conditions.push("EvidenceNumber LIKE @EvidenceNumber");
        }

        if(EvidenceName) {
            request.input("EvidenceName", sql.NVarChar(150), `%${EvidenceName}%`);
            conditions.push("EvidenceName LIKE @EvidenceName");
        }

        if(EvidenceType) {
            request.input("EvidenceType", sql.NVarChar(50), EvidenceType);
            conditions.push("EvidenceType = @EvidenceType");
        }

        if(Status) {
            request.input("Status", sql.NVarChar(30), Status);
            conditions.push("Status = @Status");
        }
        let query = "SELECT * FROM dbo.Evidence";

        if(conditions.length > 0){
            query += " WHERE " + conditions.join(" AND ");
        }
        query += " ORDER BY EvidenceID DESC";

        const result = await request.query(query);

        res.status(200).json(result.recordset);
    } catch (error) {
        res.status(500).json({
            message: "Deliller getirilmedi.",
            error: error.message
        });
    }
};

export const addEvidence = async (reg, res) => {
    try {
        const {
            EvidenceNumber,
            EvidenceName,
            Description,
            EvidenceType,
            CollectedBy,
            CollectionDate,
            Status
        } = reg.body;

        if(!EvidenceNumber || !EvidenceName){
            return res.status(400).json({
                message: "Delil numarası ve delil adı zorunludur."
            });
        }

        const request = new sql.Request();

        request.input("EvidenceNumber", sql.NVarChar(50), EvidenceNumber);
        request.input("EvidenceName", sql.NVarChar(150), EvidenceName);
        request.input("Description", sql.NVarChar(500), Description || null);
        request.input("EvidenceType", sql.NVarChar(50), EvidenceType || null);
        request.input("CollectedBy", sql.INT, CollectedBy);
        request.input("CollectionDate", sql.DateTime2, CollectionDate || null);
        request.input("Status", sql.NVarChar(30), Status || null);

        const result = await request.query(`
            INSERT INTO dbo.Evidence
            (
            EvidenceNumber,
            EvidenceName,
            Description,
            EvidenceType,
            CollectedBy,
            CollectionDate,
            Status
            )
            OUTPUT INSERTED.*
            VALUES
            (
            @EvidenceNumber,
            @EvidenceName,
            @Description,
            @EvidenceType,
            @CollectedBy,
            @CollectionDate,
            @Status
            )
            `);

            await logEvidenceAction(
                result.recordset[0].EvidenceID,
                "CREATE",
                "Yeni delil kaydı oluşturuldu."
            );

            res.status(201).json({
                message: "Delil başarıyla eklendi.",
                evidence: result.recordset[0]
            });
} catch (error) {
    res.status(500).json({
        message: "Delil eklenemedi.",
        error: error.message
    });
    }
};

export const updateEvidence = async (reg, res) => {
    try {
        const { id } = reg.params;

        const {
            EvidenceNumber,
            EvidenceName,
            Description,
            EvidenceType,
            CollectedBy,
            CollectionDate,
            Status,
        } = reg.body;

        const request = new sql.Request();

        request.input("EvidenceID", sql.INT, id);
        request.input("EvidenceNumber", sql.NVarChar(50), EvidenceNumber);
        request.input("EvidenceName", sql.NVarChar(150), EvidenceName);
        request.input("Description", sql.NVarChar(500), Description);
        request.input("EvidenceType", sql.NVarChar(50), EvidenceType);
        request.input("CollectedBy", sql.INT, CollectedBy);
        request.input("CollectionDate", sql.DateTime2, CollectionDate || null);
        request.input("Status", sql.NVarChar(30), Status);

        const result = await request.query(`
            UPDATE dbo.Evidence
            SET
            EvidenceNumber = @EvidenceNumber,
            EvidenceName = @EvidenceName,
            Description = @Description,
            EvidenceType = @EvidenceType,
            CollectedBy = @CollectedBy,
            CollectionDate = @CollectionDate,
            Status = @Status
            OUTPUT INSERTED.*
            WHERE EvidenceID = @EvidenceID
            `);
            if(result.recordset.length === 0){
                return res.status(404).json({
                    message: "Delil bulunamadı."
                });
            }

            await logEvidenceAction(
                result.recordset[0].EvidenceID,
                "UPDATE",
                "Delil kaydı güncellendi."
            );

            res.status(200).json({
                message: "Delil başarıyla güncellendi.",
                evidence: result.recordset[0]
            });
    } catch (error){
        res.status(500).json({
            message: "Delil güncellenemedi",
            error: error.message
        });
    }
};

export const deleteEvidence = async (reg, res) => {
    try {
        const { id } = reg.params;
        
        const request = new sql.Request();

        request.input("EvidenceID", sql.INT, id);

        const result = await request.query(`
            DELETE FROM dbo.Evidence
            OUTPUT DELETED.*
            WHERE EvidenceID = @EvidenceID
            `);
            if(result.recordset.length === 0){
                return res.status(404).json({
                    message: "Delil bulunamadı."
                });
            }

            await logEvidenceAction(
                result.recordset[0].EvidenceID,
                "DELETE",
                "Delil kaydı silindi."
            );

            res.status(200).json({
                message: "Delil başaarıyla silindi.",
                evidence: result.recordset[0]
            });
    } catch (error) {
        res.status(500).json({
            message: "Delil silinemedi.",
            error: error.message
        });
    }
};

export const uploadEvidence = async (req, res) => {
    try {
        if(!req.file){
            return res.status(400).json({
                message: "Lütfen bir dosya seçin."
            });
        }
        const { EvidenceID } = req.body;

        if(!EvidenceID){
            return res.status(400).json({
                message: "EvidenceID gereklidir."
            });
        }
        const fileBuffer = fs.readFileSync(req.file.path);

        const fileHash = crypto
        .createHash("sha256")
        .update(fileBuffer)
        .digest("hex");

        const request = new sql.Request();

        request.input("EvidenceID", sql.INT, EvidenceID);
        request.input("FileName", sql.NVarChar(255), req.file.originalname);
        request.input("FilePath", sql.NVarChar(500), req.file.path);
        request.input("FileSize", sql.BIGINT, req.file.size);
        request.input("HashAlgorithm", sql.NVarChar(20), "SHA-256");
        request.input("HashValue", sql.NVarChar(64), fileHash);

        const result = await request.query(`
            INSERT INTO dbo.EvidenceFiles
            (
            EvidenceID,
            FileName,
            FilePath,
            FileSize,
            HashAlgorithm,
            HashValue,
            UploadDate
            )
            OUTPUT INSERTED.*
            VALUES
            (
            @EvidenceID,
            @FileName,
            @FilePath,
            @FileSize,
            @HashAlgorithm,
            @HashValue,
            GETDATE()
            )
            `);
            res.status(201).json({
                message: "Dosya ve hash değeri başarıyla kaydedildi.",
                file: result.recordset[0]
            });
    } catch (error){
        res.status(500).json({
            message: "Dosya kaydedilemedi.",
            error: error.message
        });
    }
};

export const verifyEvidence = async (req, res) => {
    try {
        const { fileId } = req.params;

        const request = new sql.Request();

        request.input("FileID", sql.INT, fileId);

        const result = await request.query(`
            SELECT FileID, FilePath, HashAlgorithm, HashValue
            FROM dbo.EvidenceFiles
            WHERE FileID = @FileID
            `);

            if(result.recordset.length === 0){
                return res.status(404).json({
                    message: "Dosya kaydı bulunamadı."
                });
            }

            const file = result.recordset[0];

            console.log("DOĞRULANAN DOSYA: ", file.FilePath);

            const absolutePath = path.resolve(
                process.cwd(),
                file.FilePath
            );
            
            if(!fs.existsSync(absolutePath)){
                return res.status(404).json({
                    message: "Dosya sunucuda bulunamadı."
                });
            }

            const fileBuffer = fs.readFileSync(absolutePath);

            const currentHash = crypto
            .createHash(file.HashAlgorithm.toLowerCase().replace(/[-\s]/g, ""))
            .update(fileBuffer)
            .digest("hex");

            const isIntact = currentHash === file.HashValue;

            return res.status(200).json({
                message: isIntact
                ? "Dosya bütünlüğü doğrulandı."
                : "UYARI! Dosyanın bütünlüğü değişmiş.",
                fileId: file.FileID,
                originalHash: file.HashValue,
                currentHash: currentHash,
                isIntact: isIntact
            });
    } catch (error){
        res.status(500).json({
            message: "Hash doğrulaması başarısız.",
            error: error.message
        });
    }
};

export const getEvidenceAuditLogs = async (req, res) => {
    try {
        const request = new sql.Request();

        const result = await request.query(`
            SELECT * 
            FROM dbo.EvidenceAuditLogs
            ORDER BY CreatedAt DESC
            `);

            res.status(200).json({
                message: "İşlem kayıtları başarıyla getirildi.",
                logs: result.recordset
            });
    } catch (error){
        res.status(500).json({
            message: "İşlem kayıtları getirilemedi.",
            error: error.message
        });
    }
};

export const getEvidenceFiles = async (req, res) => {
    try{
        const request = new sql.Request();

        const result = await request.query(`
            SELECT
            FileID,
            EvidenceID,
            FileName,
            FileSize,
            HashAlgorithm,
            HashValue,
            UploadDate
            FROM dbo.EvidenceFiles
            ORDER BY UploadDate DESC
            `);

            res.status(200).json({
                files: result.recordset
            });
    } catch(error){
        res.status(500).json({
            message: "Dosyalar getirilemedi.",
            error: error.message
        });
    }
};