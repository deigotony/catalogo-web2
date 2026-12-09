const UsuarioRepository = require('../repositories/UsuarioRepository');

class UsuarioService {
    constructor(repositorio){ // usuarioRepository por padrão
        this.repository=repositorio;
    }

    async cadastrarUsuario({nome, email, senha}){
        if(!nome || !email || !senha){
            throw ({erro: 'todos os campos são obrigatórios', status: 400});
        }

        const usuariosExistentes = await this.repository.listarTodos({email: email});
        if(usuariosExistentes.length > 0){
            throw ({erro:'email já cadastrado no sistema', status: 409});
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)){
            throw ({erro:"email inválido", status: 400});
        }

        const novoUsuario = await this.repository.criar({
            nome,
            email,
            senha
        });

        return {
            usuarioId: novoUsuario.usuarioId,
            nome: novoUsuario.nome,
            email: novoUsuario.email,
            senha: novoUsuario.senha
        };
    }   

    async autenticar({email, senha}){
        if(!email || !senha){
            throw ({erro:'email e senha sao obrigatorios', status: 400});
        }

        const usuarios = await this.repository.listarTodos({email});
        const usuario = usuarios[0];

        if(!usuario){
            throw ({erro: 'credenciais invalidas', status: 401});
        }

        if(usuario.senha !== senha){
            throw ({erro: 'credenciais invalidas', status: 401});
        }

        return {
            usuarioId: usuario.usuarioId,
            nome: usuario.nome,
            email: usuario.email
        };
    }

    async buscarPorId(id){
        const usuario = await this.repository.buscarPorId(id);
        if(!usuario){
            throw ({erro: 'usuario nao encontrado'});
        }
        return {
            usuarioId: usuario.usuarioId,
            nome: usuario.nome,
            email: usuario.email,
            senha: usuario.senha
        };
    }

    async listarTodos(){
        return await this.repository.listarTodos();
    }
    async atualizar(id, dados){
        const usuario= await this.repository.atualizar(id, dados);
        if (!usuario) throw ({erro: "id inválido"});
        return usuario;
    }
    async excluir(id){
        const usuario=await this.repository.excluir(id);
        if (!usuario) throw ({erro: "id inválido"});
        return usuario;
    }
    /*
    excluir(id, t=undefined){
        return Usuario.destroy({where: {usuarioId: id}, transaction: t);
    }*/

}

module.exports = new UsuarioService(UsuarioRepository);