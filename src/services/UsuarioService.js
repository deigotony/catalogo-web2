
const UsuarioRepository = require('../repositories/UsuarioRepository');

class UsuarioService {
    constructor(repositorio) {
        this.repository = repositorio;
    }

    dadosPublicos(usuario) {
        return {
            usuarioId: usuario.usuarioId,
            nome: usuario.nome,
            email: usuario.email
        };
    }

    async cadastrarUsuario({ nome, email, senha }) {
        if (!nome || !email || !senha) {
            throw {
                erro: 'Todos os campos são obrigatórios',
                status: 400
            };
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(email)) {
            throw {
                erro: 'Email inválido',
                status: 422
            };
        }

        const usuariosExistentes =
            await this.repository.listarTodos({ email });

        if (usuariosExistentes.length > 0) {
            throw {
                erro: 'Email já cadastrado no sistema',
                status: 409
            };
        }

        const novoUsuario = await this.repository.criar({
            nome,
            email,
            senha
        });

        return this.dadosPublicos(novoUsuario);
    }

    async autenticar({ email, senha }) {
        if (!email || !senha) {
            throw {
                erro: 'Email e senha são obrigatórios',
                status: 400
            };
        }

        const usuarios = await this.repository.listarTodos({ email });
        const usuario = usuarios[0];

        if (!usuario || usuario.senha !== senha) {
            throw {
                erro: 'Credenciais inválidas',
                status: 401
            };
        }

        return this.dadosPublicos(usuario);
    }

    async buscarPorId(id) {
        const usuario = await this.repository.buscarPorId(id);

        if (!usuario) {
            throw {
                erro: 'Usuário não encontrado',
                status: 404
            };
        }

        return this.dadosPublicos(usuario);
    }

    async listarTodos() {
        const usuarios = await this.repository.listarTodos();

        return usuarios.map(usuario => this.dadosPublicos(usuario));
    }

    async atualizar(id, dados, usuarioAutenticado) {
        if (dados.email!==undefined){
            const usuariosExistentes =
                await this.repository.listarTodos({email: dados.email});

            if (usuariosExistentes.length > 0) {
                throw {
                    erro: 'Email já cadastrado no sistema',
                    status: 409
                };
            }
        }
        if (usuarioAutenticado.role!=='admin' && dados.usuarioId!==undefined && Number(dados.usuarioId)!==Number(id)){
            throw{erro: 'você não pode alterar seu ID', status: 403};
        }

        if (usuarioAutenticado.role!=='admin' && String(usuarioAutenticado.usuarioId) !== String(id)){
            throw{
                erro: 'você não pode alterar os dados de outros usuários',
                status: 403
            }
        }

        const usuario = await this.repository.atualizar(id, dados);

        if (!usuario || usuario[0] === 0) {
            throw {
                erro: 'Usuário não encontrado',
                status: 404
            };
        }

        return this.buscarPorId(id);
    }

    async excluir(id) {
        const usuario = await this.repository.excluir(id);

        if (!usuario) {
            throw {
                erro: 'Usuário não encontrado',
                status: 404
            };
        }

        return {
            usuarioId: id
        };
    }
}

module.exports = new UsuarioService(UsuarioRepository);
