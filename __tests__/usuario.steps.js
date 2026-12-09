const { loadFeature, defineFeature } = require('jest-cucumber');

const feature = loadFeature('features/usuario.feature');
const {QueryTypes}=require('sequelize');
const app=require('../src/app');
const request=require("supertest");
//jest.setTimeout(10000);
const sequelize=require("../src/config/database");
const jwt=require('jsonwebtoken');
// preciso configurar a senha no jwt ainda
//esses logins tao tudo errado, executando o mesmo teste de cadastro
defineFeature(feature, (test)=>{
    beforeAll(async ()=>{await sequelize.authenticate();
        await sequelize.sync();
    });
    let res, token;
    test('Cadastro de usuário válido', ({when, given, and, then})=>{
        given('que não estou autenticado', ()=>{});
        and(/^não existe usuário (.*)$/, async (e)=>{
            await sequelize.query('DELETE FROM usuarios WHERE email= ?', {replacements: [e]});
        });
        when(/^tento cadastrar email (.*), senha (.*) e nome (.*)$/, async (e, s, n)=>{
            res = await request(app).post('/usuarios').send({
                nome: n, senha: s, email: e
            });
            
        });
        then('a conta deve ser criada', ()=>{});
        and('o código retornado deve ser 201', ()=>expect(res.status).toBe(201));
    });
    
    test('Cadastro de usuário já existente', ({when, given, and, then})=>{
        given('que não estou autenticado', ()=>{});
        and(/^existe um usuário (.*)$/, async (e)=>{
            const q=await sequelize.query('SELECT * FROM usuarios WHERE email=?', {replacements: [e], type: QueryTypes.SELECT});
            if (q.length===0){
                await sequelize.query('INSERT INTO usuarios (nome, email, senha) VALUES (?, ?, ?)', {replacements: ['teste', e, '123']});
            }
        })
        when(/^tento cadastrar email (.*)$/, async (email)=>{
            res=await request(app).post('/usuarios').send({
                nome: 'a',
                email,
                senha: 'a'
            });
        });
        then('a conta não deve ser criada', ()=>{});
        and('o código retornado deve ser erro 409', ()=>expect(res.status).toBe(409));
    });

    test('Login de usuário válido', ({when, given, and, then})=>{
        given('que não estou autenticado', ()=>{});
        and(/^existe um usuário (.*) com senha (.*)$/, async (e, s)=>{
            const q=await sequelize.query('SELECT * FROM usuarios WHERE email=?', {replacements: [e], type: QueryTypes.SELECT});
            if (q.length===0){
                await sequelize.query('INSERT INTO usuarios (nome, email, senha) VALUES (?, ?, ?)', {replacements: ['teste', e, s]});
            }
        });
        when(/^faço login com email (.*) e senha (.*)$/, async (email, senha)=>{
            res=await request(app).post('/usuarios/login').send({
                email,
                senha
            })
        });
        then('devo estar autenticado com email e senha informados', ()=>{
            token=res.body.token;
            expect(token).toBeDefined();
            expect(()=>{
                jwt.verify(token, process.env.JWT_SECRET);
            }).not.toThrow();
        });
        and('o código retornado deve ser 200', ()=>expect(res.status).toBe(200));
    });

    test('Login de usuário com senha incorreta', ({when, given, and, then})=>{
        given('que não estou autenticado', ()=>{});
        and(/^existe um usuário (.*) com senha (.*)$/, async (e, s)=>{
            const q=await sequelize.query('SELECT * FROM usuarios WHERE email=?', {replacements: [e], type: QueryTypes.SELECT});
            if (q.length===0){
                await sequelize.query('INSERT INTO usuarios (nome, email, senha) VALUES (?, ?, ?)', {replacements: ['teste', e, s]});
            }
        });
        when(/^faço login (.*) com senha (.*)$/, async (email, senha)=>{
            resposta=await request(app).post('/usuarios/login').send({
                email,
                senha
            })
        });
        then('não devo estar autenticado', ()=>{
            token=res.body.token;
            expect(token).not.toBeDefined();
        });
        and('o código retornado deve ser erro 401', ()=>expect(res.status).toBe(401));
    });

    test('Login de usuário inexistente', ({when, given, and, then})=>{
        given('que não estou autenticado', ()=>{});
        and(/^não existe um usuário (.*)$/, async (e)=>{
            await sequelize.query('DELETE FROM usuarios WHERE email= ?', {replacements: [e]});
        });
        when(/^faço login (.*)$/, async (email)=>{
            res = await request(app).post('/usuarios/login').send({
                email, senha: '123'
            });
        });
        then('não devo estar autenticado', async ()=>{
            token=res.body.token;
            expect(token).not.toBeDefined();
        });
        and('o código retornado deve ser 401', ()=>expect(res.status).toBe(401));
    });

});

