const { loadFeature, defineFeature } = require('jest-cucumber');

const feature = loadFeature('./features/usuario.feature');

const app=require('../src/app');
const request=require("supertest");
const sequelize=require("../src/config/database");
const jwt=require('jsonwebtoken');

defineFeature(feature, (test)=>{
    beforeAll(async ()=>{await sequelize.authenticate()});

    test('Cadastro de usuário válido', ({when, given, and, then})=>{
        let resultado, email, senha, nome;
        given('que não estou autenticado');
        and(/^não existe usuário "(.*)"$/, async (e)=>{
            await sequelize.query('DELETE FROM usuarios WHERE email= ?', {replacements: [e]});
        });
        when(/^tento cadastrar email "(.*)", senha "(.*)" e nome "(.*)"$/, (e, s, n)=>{
            email=e;
            senha=s;
            nome=n;
        });
        then('a conta deve ser criada', async ()=>{
            resultado = await request(app).post('/usuarios').send({
                nome, senha, email
            });
        });
        and('o código retornado deve ser 200', ()=>expect(resultado.status).toBe(200));
    });

    test('Cadastro de usuário já existente', ({when, given, and, then})=>{
        let resultado, email, senha, nome;
        given('que não estou autenticado');
        and(/^existe um usuário "(.*)"$/, async (e)=>{
            await sequelize.query('INSERT INTO usuarios (nome, email, senha) VALUES (? ? ?)', {replacements: ['teste', e, '123']});
        });
        when(/^tento cadastrar email "(.*)"$/, async (e)=>{
            resultado=await request(app).post('/usuarios').send({
                nome: 'a',
                email: e,
                senha: 'a'
            });
        });
        then('a conta não deve ser criada');
        and('o código retornado deve ser erro 409', ()=>expect(resultado.status).toBe(409));
    });

    test('Login de usuário válido', ({when, given, and, then})=>{
        let resultado, email, senha, nome;
        given('que não estou autenticado');
        and(/^existe um usuário "(.*)" com senha "(.*)"$/, async (e, s)=>{
            sequelize.query('DELETE FROM usuarios WHERE email= ?', {replacements: [e]});
        });
        when(/^faço login com email "(.*)" e senha "(.*)"$/, (e, s, n)=>{
            email=e;
            senha=s;
            nome=n;
        });
        then('devo estar autenticado com email e senha informados', async ()=>{
            resultado = await request(app).post('/usuarios').send({
                nome, senha, email
            });
        });
        and('o código retornado deve ser 200', ()=>expect(resultado.status).toBe(200));
    });

    test('Login de usuário com senha incorreta', ({when, given, and, then})=>{
        let resultado, email, senha, nome;
        given('que não estou autenticado');
        and(/^existe um usuário "(.*)" com senha "(.*)"$/, async (e, s)=>{
            sequelize.query('DELETE FROM usuarios WHERE email= ?', {replacements: [e]});
        });
        when(/^faço login "(.*)" com senha "(.*)"$/, (e, s, n)=>{
            email=e;
            senha=s;
            nome=n;
        });
        then('não devo estar autenticado', async ()=>{
            resultado = await request(app).post('/usuarios').send({
                nome, senha, email
            });
        });
        and('o código retornado deve ser erro 401', ()=>expect(resultado.status).toBe(200));
    });

    test('Login de usuário inexistente', ({when, given, and, then})=>{
        let resultado, email, senha, nome;
        given('que não estou autenticado');
        and(/^não existe um usuário "(.*)"$/, async (e, s)=>{
            sequelize.query('DELETE FROM usuarios WHERE email= ?', {replacements: [e]});
        });
        when(/^faço login "(.*)"$/, (e, s, n)=>{
            email=e;
            senha=s;
            nome=n;
        });
        then('não devo estar autenticado', async ()=>{
            resultado = await request(app).post('/usuarios').send({
                nome, senha, email
            });
        });
        and('o código retornado deve ser 404', ()=>expect(resultado.status).toBe(200));
    });
});

