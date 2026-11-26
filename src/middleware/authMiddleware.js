import jwt from "jsonwebtoken";

export const verifyToken = (req, res, next) => {
    const authHeader = req.get("Authorization");

   if(!authHeader || typeof authHeader !== "string" || !authHeader.startsWith("Bearer ")){
    return res.status(401).json({
        message: "Token bulunamadı. Giriş yapmalısınız."
    });
   }

    const token = authHeader.split(" ")[1];

    try{
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        req.user = decoded;

        next();
    } catch (error) {
        return res.status(403).json({
            message: "Geçersiz veya süresi dolmuş token."
        });
    }
};

export const isAdmin = (req, res, next) => {
    if(req.user.Role !== "Admin") {
        return res.status(403).json({
            message: "Bu işlem için admin yetkisi gerekiyor."
        });
    }
    next();
};

export const authorizeRoles = (...allowedRoles) => {
    return (req, res, next) => {

        if(!req.user || !allowedRoles.includes(req.user.Role)) {
            return res.status(403).json({
                message: "Bu işlem için yetkiniz bulunmuyor."
            });
        }
        next();
    };
};