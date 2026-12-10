
const jwt = require('jsonwebtoken');

function estaAutenticado(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
        return res.status(401).json({
            erro: 'Não autorizado: token não informado'
        });
    }

    const partes = authHeader.split(' ');

    if (
        partes.length !== 2 ||
        partes[0] !== 'Bearer' ||
        !partes[1]
    ) {
        return res.status(401).json({
            erro: 'Formato de token inválido'
        });
    }

    const token = partes[1];

    if (!process.env.JWT_SECRET) {
        console.error('JWT_SECRET não configurado');

        return res.status(500).json({
            erro: 'Erro interno de configuração'
        });
    }

    try {
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        req.usuario = decoded;

        return next();

    } catch (error) {
        console.error('Erro ao validar JWT:', error.message);

        return res.status(401).json({
            erro: 'Token inválido ou expirado'
        });
    }
}

module.exports = { estaAutenticado };
