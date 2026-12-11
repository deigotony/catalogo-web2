
const usuarioService = require('../services/UsuarioService');
const jwt = require('jsonwebtoken');

class UsuarioController {

    async cadastrar(req, res) {
        try {
            const { nome, email, senha } = req.body;

            const novoUsuario = await usuarioService.cadastrarUsuario({
                nome,
                email,
                senha
            });

            return res.status(201).json({
                sucesso: 'Usuário cadastrado com sucesso',
                usuario: novoUsuario
            });

        } catch (error) {
            return res.status(error.status || 500).json({
                erro: error.erro || 'Erro ao cadastrar usuário'
            });
        }
    }

    async listarTodos(req, res) {
        try {
            const lista = await usuarioService.listarTodos();
            return res.status(200).json(lista);

        } catch (error) {
            return res.status(error.status || 500).json({
                erro: error.erro || 'Erro ao listar usuários'
            });
        }
    }

    async buscarPorId(req, res) {
        try {
            const { id } = req.params;
            const usuario = await usuarioService.buscarPorId(id);

            return res.status(200).json(usuario);

        } catch (error) {
            return res.status(error.status || 500).json({
                erro: error.erro || 'Erro ao buscar usuário'
            });
        }
    }

    async alterar(req, res) {
        try {
            const { id } = req.params;
            const usuario = await usuarioService.atualizar(id, req.body, req.usuario);

            return res.status(200).json({
                sucesso: 'Usuário atualizado com sucesso',
                usuario
            });

        } catch (error) {
            return res.status(error.status).json({
                erro: error.erro
            });
        }
    }

    async excluir(req, res) {
        try {
            const { id } = req.params;
            const usuarioId = req.usuario.usuarioId;

            if ((Number(id) !== Number(usuarioId)) && req.usuario.role!=='admin') {
                return res.status(403).json({ mensagem: 'você não pode excluir outros usuários' });
            }
            const usuario = await usuarioService.excluir(id);

            return res.status(204).json({
                sucesso: 'Usuário removido com sucesso',
                usuario
            });

        } catch (error) {
            return res.status(error.status).json({
                erro: error.erro || 'Erro ao excluir usuário'
            });
        }
    }

    async login(req, res) {
        try {
            const { email, senha } = req.body;

            const usuario = await usuarioService.autenticar({
                email,
                senha
            });

            if (!process.env.JWT_SECRET) {
                console.error('JWT_SECRET não configurado');

                return res.status(500).json({
                    erro: 'Erro interno de configuração'
                });
            }

            const token = jwt.sign(
                {
                    usuarioId: usuario.usuarioId,
                    email: usuario.email,
                    nome: usuario.nome,
                    role: usuario.role
                },
                process.env.JWT_SECRET,
                {
                    expiresIn: '1h'
                }
            );

            return res.status(200).json({
                sucesso: 'Login realizado com sucesso',
                usuario,
                token
            });

        } catch (error) {
            return res.status(error.status || 500).json({
                erro: error.erro || 'Erro ao realizar login'
            });
        }
    }

    async logout(req, res) {
        return res.status(200).json({
            sucesso: 'Logout realizado com sucesso',
            mensagem: 'Descarte o token armazenado no cliente.'
        });
    }

    async me(req, res) {
        return res.status(200).json({
            usuario: req.usuario
        });
    }
}

module.exports = new UsuarioController();
