import jwt from 'jsonwebtoken';

export const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({
            success: false,
            message: 'Acceso denegado. Token requerido.'
        });
    }

    try {
        const verified = jwt.verify(token, process.env.JWT_SECRET || 'tu_clave_secreta_para_desarrollo');
        req.user = verified.user;
        req.empresa = verified.empresa;
        next();
    } catch (error) {
        res.status(400).json({
            success: false,
            message: 'Token inválido'
        });
    }
};

export default {
    authenticateToken
};