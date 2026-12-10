const usuarioService = require('../services/UsuarioService');
const jwt = require('jsonwebtoken');
class UsuarioController {
    async cadastrar(req, res) {
        try {
            const { nome, email, senha } = req.body;
            const novoUsuario = await usuarioService.cadastrarUsuario({ nome, email, senha });
            return res.status(201).json({ sucesso: 'usuario cadastrado com sucesso', usuario: novoUsuario });
        } catch (error) {
            return res.status(error.status).json(error);
        }
    }

    async listarTodos(req, res) {
        try {
            const lista = await usuarioService.listarTodos();
            return res.status(200).json(lista);
        } catch (error) {
            return res.status(400).json(error);
        }
    }

    async buscarPorId(req, res) {
        try {
            const { id } = req.params;
            const usuario = await usuarioService.buscarPorId(id);
            return res.status(200).json(usuario);
        } catch (error) {
            return res.status(404).json(error);
        }
    }

    async alterar(req, res) {
        try {
            const { id } = req.params;
            const usuario = await usuarioService.atualizar(id, req.body);
            return res.status(201).json({ sucesso: "usuário atualizado com sucesso", usuario });
        } catch (error) {
            return res.status(400).json(error);
        }
    }
    async excluir(req, res) {
        try {
            const { id } = req.params;
            const usuario = await usuarioService.excluir(id);
            return res.status(201).json({ sucesso: "usuário removido com sucesso", usuario });
        } catch (error) {
            return res.status(404).json(error);
        }
    }

    async login(req, res) {
        try {
            const { email, senha } = req.body;
            const usuario = await usuarioService.autenticar({ email, senha });
            const token = jwt.sign(
                {
                    id: usuario.id,
                    email: usuario.email,
                    nome: usuario.nome
                },
                process.env.JWT_SECRET,
                {
                    expiresIn: '1h'
                }
            );
            return res.status(200).json({
                sucesso: 'login realizado com sucesso',
                token
            });
        } catch (error) {
            console.log("Erro capturado no service:", error.message);
            return res.status(error.status || 500).json({
                erro: error.message
            });
        }
    }

    async logout(req, res) {
        return res.status(200).json({
            sucesso: 'logout realizado com sucesso'
        });
    }

    async me(req, res) {
        return res.status(200).json(req.usuario);
    }
}

module.exports = new UsuarioController();