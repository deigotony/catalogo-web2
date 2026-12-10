

const { loadFeature, defineFeature } = require('jest-cucumber');
const feature = loadFeature('features/usuario.feature');

const { QueryTypes } = require('sequelize');
const app = require('../src/app');
const request = require('supertest');
const sequelize = require('../src/config/database');
const jwt = require('jsonwebtoken');

if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET não configurado nos testes');
}

defineFeature(feature, (test) => {

    beforeAll(async () => {
        await sequelize.authenticate();
        await sequelize.sync();
    });

    let res;
    let token;

    test('Cadastro de usuário válido', ({ when, given, and, then }) => {

        given('que não estou autenticado', () => {
            token = undefined;
        });

        and(/^não existe usuário (.*)$/, async (email) => {
            await sequelize.query(
                'DELETE FROM usuarios WHERE email = ?',
                { replacements: [email] }
            );
        });

        when(/^tento cadastrar email (.*), senha (.*) e nome (.*)$/, async (email, senha, nome) => {
            res = await request(app)
                .post('/usuarios')
                .send({ nome, senha, email });
        });

        then('a conta deve ser criada', () => {
            expect(res.body.usuario).toBeDefined();
            expect(res.body.usuario.email).toBeDefined();
            expect(res.body.usuario.senha).toBeUndefined();
        });

        and('o código retornado deve ser 201', () => {
            expect(res.status).toBe(201);
        });
    });

    test('Cadastro de usuário já existente', ({ when, given, and, then }) => {

        given('que não estou autenticado', () => { });

        and(/^existe um usuário (.*)$/, async (email) => {
            const usuarios = await sequelize.query(
                'SELECT * FROM usuarios WHERE email = ?',
                {
                    replacements: [email],
                    type: QueryTypes.SELECT
                }
            );

            if (usuarios.length === 0) {
                await sequelize.query(
                    'INSERT INTO usuarios (nome, email, senha) VALUES (?, ?, ?)',
                    { replacements: ['teste', email, '123'] }
                );
            }
        });

        when(/^tento cadastrar email (.*)$/, async (email) => {
            res = await request(app)
                .post('/usuarios')
                .send({
                    nome: 'a',
                    email,
                    senha: 'a'
                });
        });

        then('a conta não deve ser criada', () => {
            expect(res.body.erro).toBeDefined();
        });

        and('o código retornado deve ser erro 409', () => {
            expect(res.status).toBe(409);
        });
    });

    test('Login de usuário válido', ({ when, given, and, then }) => {

        given('que não estou autenticado', () => {
            token = undefined;
        });

        and(/^existe um usuário (.*) com senha (.*)$/, async (email, senha) => {
            const usuarios = await sequelize.query(
                'SELECT * FROM usuarios WHERE email = ?',
                {
                    replacements: [email],
                    type: QueryTypes.SELECT
                }
            );

            if (usuarios.length === 0) {
                await sequelize.query(
                    'INSERT INTO usuarios (nome, email, senha) VALUES (?, ?, ?)',
                    { replacements: ['teste', email, senha] }
                );
            }
        });

        when(/^faço login com email (.*) e senha (.*)$/, async (email, senha) => {
            res = await request(app)
                .post('/usuarios/login')
                .send({ email, senha });
        });

        then('devo estar autenticado com email e senha informados', () => {
            token = res.body.token;

            expect(token).toBeDefined();

            const decoded = jwt.verify(
                token,
                process.env.JWT_SECRET
            );

            expect(decoded.email).toBeDefined();
            expect(decoded.usuarioId).toBeDefined();
            expect(decoded.nome).toBeDefined();
        });

        and('o código retornado deve ser 200', () => {
            expect(res.status).toBe(200);
        });
    });

    test('Login de usuário com senha incorreta', ({ when, given, and, then }) => {

        given('que não estou autenticado', () => {
            token = undefined;
        });

        and(/^existe um usuário (.*) com senha (.*)$/, async (email, senha) => {
            const usuarios = await sequelize.query(
                'SELECT * FROM usuarios WHERE email = ?',
                {
                    replacements: [email],
                    type: QueryTypes.SELECT
                }
            );

            if (usuarios.length === 0) {
                await sequelize.query(
                    'INSERT INTO usuarios (nome, email, senha) VALUES (?, ?, ?)',
                    { replacements: ['teste', email, senha] }
                );
            }
        });

        when(/^faço login (.*) com senha (.*)$/, async (email, senha) => {
            res = await request(app)
                .post('/usuarios/login')
                .send({ email, senha });
        });

        then('não devo estar autenticado', () => {
            expect(res.body.token).toBeUndefined();
            expect(res.body.erro).toBeDefined();
        });

        and('o código retornado deve ser erro 401', () => {
            expect(res.status).toBe(401);
        });
    });

    test('Login de usuário inexistente', ({ when, given, and, then }) => {

        given('que não estou autenticado', () => {
            token = undefined;
        });

        and(/^não existe um usuário (.*)$/, async (email) => {
            await sequelize.query(
                'DELETE FROM usuarios WHERE email = ?',
                { replacements: [email] }
            );
        });

        when(/^faço login (.*)$/, async (email) => {
            res = await request(app)
                .post('/usuarios/login')
                .send({
                    email,
                    senha: '123'
                });
        });

        then('não devo estar autenticado', () => {
            expect(res.body.token).toBeUndefined();
        });

        and('o código retornado deve ser 401', () => {
            expect(res.status).toBe(401);
        });
    });

    test('Consultar usuário autenticado com token válido', ({ given, when, then, and }) => {
        given('que estou autenticado', async () => {
            const email = 'teste@gmail.com';
            const senha = '123';

            await sequelize.query(
                'DELETE FROM usuarios WHERE email = ?',
                {
                    replacements: [email]
                }
            );

            await sequelize.query(
                'INSERT INTO usuarios (nome, email, senha) VALUES (?, ?, ?)',
                {
                    replacements: ['teste', email, senha]
                }
            );

            const login = await request(app)
                .post('/usuarios/login')
                .send({ email, senha });

            expect(login.status).toBe(200);

            token = login.body.token;

            expect(token).toBeDefined();
        });

        when('acesso meus dados', async () => {
            res = await request(app)
                .get('/usuarios/me')
                .set('Authorization', `Bearer ${token}`);

            console.log('STATUS:', res.status);
            console.log('BODY:', JSON.stringify(res.body, null, 2));
        });

        then('meus dados devem ser retornados', () => {
            expect(res.status).toBe(200);
        });

        and('o código retornado deve ser 200', () => {
            expect(res.status).toBe(200);
        });
    });

    test('Consultar usuário sem token', ({ given, when, then, and }) => {
        given('que não estou autenticado', () => { });

        when('acesso meus dados', async () => {
            res = await request(app).get('/usuarios/me');
        });

        then('o acesso deve ser negado', () => {
            expect(res.body.erro).toBeDefined();
        });

        and('o código retornado deve ser 401', () => {
            expect(res.status).toBe(401);
        });
    });

    test('Consultar usuário com token inválido', ({ given, when, then, and }) => {
        given('que possuo um token inválido', () => {
            token = 'token.invalido';
        });

        when('acesso meus dados', async () => {
            res = await request(app)
                .get('/usuarios/me')
                .set('Authorization', `Bearer ${token}`);
        });

        then('o acesso deve ser negado', () => {
            expect(res.body.erro).toBeDefined();
        });

        and('o código retornado deve ser 401', () => {
            expect(res.status).toBe(401);
        });
    });

    test('Consultar usuário com token expirado', ({ given, when, then, and }) => {
        given('que possuo um token expirado', () => {
            token = jwt.sign(
                { usuarioId: 1, email: 'teste@gmail.com' },
                process.env.JWT_SECRET,
                { expiresIn: -1 }
            );
        });

        when('acesso meus dados', async () => {
            res = await request(app)
                .get('/usuarios/me')
                .set('Authorization', `Bearer ${token}`);
        });

        then('o acesso deve ser negado', () => {
            expect(res.body.erro).toBeDefined();
        });

        and('o código retornado deve ser 401', () => {
            expect(res.status).toBe(401);
        });
    });


});
