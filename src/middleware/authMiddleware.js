const jwt = require('jsonwebtoken');

function estaAutenticado(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
        return res.status(401).json({
            erro: 'Não autorizado'
        });
    }

    const token = authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({
            erro: 'Token não informado'
        });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        req.usuario = decoded;

        next();

    } catch (error) {
        return res.status(401).json({
            erro: 'Token inválido ou expirado'
        });
    }
}

module.exports = { estaAutenticado };
