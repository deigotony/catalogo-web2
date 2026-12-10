require('dotenv').config();
const { loadFeature, defineFeature } = require('jest-cucumber');
// nesses testes acho q é preferível usar SELECT EXISTS, SELECT 1  e tal pra 
// ver se uma linha existe, mas tanto faz
// 404 ou codigos genericos para evitar que hackers saibam informacoes
// adicionar testes com admin e put
// revisar partes com autenticação
// adicionar nomes q mostrem na suite de testes oq ta sendo testado
const feature = loadFeature('features/usuario.feature');
const {QueryTypes}=require('sequelize');
const app=require('../src/app');
const request=require("supertest");
//jest.setTimeout(10000);
const sequelize=require("../src/config/database");
const jwt=require('jsonwebtoken');
// preciso configurar a senha no jwt ainda
//crud
defineFeature(feature, (test)=>{
    beforeAll(async ()=>{
        await sequelize.authenticate();
        await sequelize.sync();
    });
    let res, res2, res3, res4, token, usuarioId, usuarioId2, email, senha, nome, adminId, q;
    // cadastro e login
    test('Cadastro de usuário válido', ({when, given, and, then})=>{
        given('que não estou autenticado', ()=>{});
        and(/^não existe usuário (.*)$/, async (e)=>{
            await sequelize.query('DELETE FROM usuarios WHERE email= ?', {replacements: [e]});
        });

        when(/^tento cadastrar email (.*), senha (.*) e nome (.*)$/, async (email, senha, nome) => {
            res = await request(app)
                .post('/usuarios')
                .send({ nome, senha, email });
        });
        then('a conta deve ser criada', ()=>{});
        and('o código retornado deve ser 201', ()=>expect(res.status).toBe(201));
    });
    
    test('Cadastro de usuário já existente', ({when, given, and, then})=>{
        given('que não estou autenticado', ()=>{});
        and(/^existe um usuário (.*)$/, async (e)=>{
            q=await sequelize.query('SELECT * FROM usuarios WHERE email=?', {replacements: [e], type: QueryTypes.SELECT});
            if (q.length===0){
                await sequelize.query('INSERT INTO usuarios (nome, email, senha) VALUES (?, ?, ?)', {replacements: ['teste', e, '123']});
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

    test('Cadastro de usuário com dados insuficientes', ({when, given, and, then})=>{
        given('que não estou autenticado', ()=>{});
        when(/^tento cadastrar email (.*), senha (.*) e nome (.*)$/, async (e, s, n)=>{
            email=e;
            senha=s;
            nome=n;
            res=await request(app).post('/usuarios').send({
                email, senha, nome
            });
        });
        and('pelo menos um dos campos está vazio', ()=>{});
        then('a conta não deve ser criada', async ()=>{
            q=await sequelize.query('SELECT * FROM usuarios WHERE email=? AND senha=? AND nome=?', {replacements: [email, senha, nome]})
        });
        and('o código retornado deve ser 400', ()=>expect(res.status).toBe(400));
    })

    test('Cadastro com email inválido', ({when, given, and, then})=>{
        given('que não estou autenticado', ()=>{});
        when(/^tento cadastrar email (.*)$/, async (e)=>{
            email=e;
            res=await request(app).post('/usuarios').send({
                email, senha: '123', nome: 'teste'
            })
        });
        and(/^o email não está no formato usuário@domínio.extensão$/, ()=>{
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            expect(emailRegex.test(email)).toBeFalsy();
        });
        then('a conta não deve ser criada', async ()=>{
            q=await sequelize.query('SELECT * FROM usuarios WHERE email=?', {replacements: [email], type: QueryTypes.SELECT});
            expect(q.length).toBe(0);
        });
        and('o código retornado deve ser 422', ()=>expect(res.status).toBe(422));
    })


    test('Login de usuário válido', ({when, given, and, then})=>{
        given('que não estou autenticado', ()=>{
            token=undefined;
        });
        and(/^existe um usuário (.*) com senha (.*)$/, async (e, s)=>{
            await sequelize.query('DELETE FROM usuarios WHERE email=?', {replacements: [e]});
            await sequelize.query('INSERT INTO usuarios (nome, email, senha) VALUES (?, ?, ?)', {replacements: ['teste', e, s]});
        });
        when(/^faço login com email (.*) e senha (.*)$/, async (e, s)=>{
            email=e;
            senha=s;
            res=await request(app).post('/usuarios/login').send({
                email,
                senha
            });
        });
        then('devo estar autenticado com o email informado', ()=>{
            token=res.body.token;
            expect(token).toBeDefined();
            expect(()=>{
                const t=jwt.verify(token, process.env.JWT_SECRET);
            }).not.toThrow();
            expect(t.email).toBe(email);
        });

        and('o código retornado deve ser 200', () => {
            expect(res.status).toBe(200);
        });
    });

    test('Login de usuário com senha incorreta', ({when, given, and, then})=>{
        given('que não estou autenticado', ()=>{});
        and(/^existe um usuário (.*) com senha (.*)$/, async (e, s)=>{
            await sequelize.query('DELETE FROM usuarios WHERE email=?', {replacements: [e]});
            await sequelize.query('INSERT INTO usuarios (nome, email, senha) VALUES (?, ?, ?)', {replacements: ['teste', e, s]});
        });
        when(/^faço login (.*) com senha (.*)$/, async (email, senha)=>{
            res=await request(app).post('/usuarios/login').send({
                email,
                senha
            })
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

    //delete
    test('Deletar usuário existente', ({when, given, and, then})=>{
        given(/^que estou autenticado como (.*)$/, async (id)=>{
            usuarioId=id;
            q=await sequelize.query('SELECT usuarioId FROM usuarios WHERE usuarioId = ?', {replacements: [id], type: QueryTypes.SELECT});
            if (q.length===0){
                await sequelize.query('DELETE FROM usuarios WHERE email=?', {replacements: ['teste@gmail.com']});
                await sequelize.query('INSERT INTO usuarios (nome, email, senha, usuarioId) VALUES (?, ?, ?, ?)', {replacements: ['teste', 'teste@gmail.com', '123', id]});
            }
            token=jwt.sign({usuarioId}, process.env.JWT_SECRET, {expiresIn: '5m'});
        });
        when('tento deletar minha conta', async ()=>{
            res = await request(app).delete(`/usuarios/${usuarioId}`).set('Authorization', `Bearer ${token}`);
        });
        then('a conta deve ser removida', async ()=>{
            q= await sequelize.query('SELECT * FROM usuarios WHERE usuarioId=?', {replacements: [usuarioId], type: QueryTypes.SELECT});
            expect(q.length).toBe(0);
        });
        and('não devo mais estar autenticado', ()=>{
            
        })
        and('o código retornado deve ser 204', ()=>expect(res.status).toBe(204));
    });

    test('Deletar outro usuário (role: usuário)', ({when, given, and, then})=>{
        given(/^que estou autenticado como (.*)$/, async (id)=>{
            usuarioId=id;
            q=await sequelize.query('SELECT usuarioId FROM usuarios WHERE usuarioId = ?', {replacements: [id], type: QueryTypes.SELECT});
            if (q.length===0){
                await sequelize.query('DELETE FROM usuarios WHERE email=?', {replacements: ['teste@gmail.com']});
                await sequelize.query('INSERT INTO usuarios (nome, email, senha, usuarioId) VALUES (?, ?, ?, ?)', {replacements: ['teste', 'teste@gmail.com', '123', id]});
            }
            token=jwt.sign({usuarioId}, process.env.JWT_SECRET, {expiresIn: '5m'});
        });
        and(/^existe outro usuário (.*)$/, async(id)=>{
            usuarioId2=id;
            q=await sequelize.query('SELECT usuarioId FROM usuarios WHERE usuarioId = ?', {replacements: [id], type: QueryTypes.SELECT});
            if (q.length===0){
                await sequelize.query('DELETE FROM usuarios WHERE email=?', {replacements: ['teste@gmail.com']});
                await sequelize.query('INSERT INTO usuarios (nome, email, senha, usuarioId) VALUES (?, ?, ?, ?)', {replacements: ['teste', 'teste@gmail.com', '123', id]});
            }
        });
        when('tento deletar o usuário', async ()=>{
            res = await request(app).delete(`/usuarios/${usuarioId2}`).set('Authorization', `Bearer ${token}`);
        });
        then('a conta não deve ser removida', async ()=>{
            q= await sequelize.query('SELECT * FROM usuarios WHERE usuarioId=?', {replacements: [usuarioId2], type: QueryTypes.SELECT});
            expect(q.length).toBe(1);
        });
        and('o código retornado deve ser 404', ()=>expect(res.status).toBe(404));
    });

    test('Deletar qualquer usuário (role: admin)', ({when, and, given, then})=>{
        given(/^que estou autenticado como (.*)$/, async(id)=>{
            adminId=id;
            q=await sequelize.query('SELECT usuarioId FROM usuarios WHERE usuarioId = ?', {replacements: [id], type: QueryTypes.SELECT});
            if (q.length===0){
                await sequelize.query('DELETE FROM usuarios WHERE email=?', {replacements: ['teste@gmail.com']});
                await sequelize.query('INSERT INTO usuarios (nome, email, senha, usuarioId) VALUES (?, ?, ?, ?)', {replacements: ['teste', 'teste@gmail.com', '123', id]});
            }
            token=jwt.sign({adminId}, process.env.JWT_SECRET, {expiresIn: '5m'});
        });
        and(/^existe um usuário (.*)$/, async(id)=>{
            usuarioId2=id;
            q=await sequelize.query('SELECT usuarioId FROM usuarios WHERE usuarioId = ?', {replacements: [id], type: QueryTypes.SELECT});
            if (q.length===0){
                await sequelize.query('DELETE FROM usuarios WHERE email=?', {replacements: ['teste@gmail.com']});
                await sequelize.query('INSERT INTO usuarios (nome, email, senha, usuarioId) VALUES (?, ?, ?, ?)', {replacements: ['teste', 'teste@gmail.com', '123', id]});
            }
        });
        when('tento deletar o usuário', async()=>{
            res=await request(app).delete(`/usuarios/${usuarioId2}`).set('Authorization', `Bearer ${token}`);
        });
        then('a conta deve ser removida', async()=>{
            q= await sequelize.query('SELECT * FROM usuarios WHERE usuarioId=?', {replacements: [usuarioId2], type: QueryTypes.SELECT});
            expect(q.length).toBe(0);
        });
        and('o código retornado deve ser 204', ()=>expect(res.status).toBe(204));
    });

    test('Deletar qualquer usuário (não autenticado)', ({when, then, given, and})=>{
        given('que não estou autenticado', ()=>{

        });
        and(/^existe um usuário (.*)$/, async(id)=>{
            usuarioId2=id;
            q=await sequelize.query('SELECT usuarioId FROM usuarios WHERE usuarioId = ?', {replacements: [id], type: QueryTypes.SELECT});
            if (q.length===0){
                await sequelize.query('DELETE FROM usuarios WHERE email=?', {replacements: ['teste@gmail.com']});
                await sequelize.query('INSERT INTO usuarios (nome, email, senha, usuarioId) VALUES (?, ?, ?, ?)', {replacements: ['teste', 'teste@gmail.com', '123', id]});
            }
        });
        when('tento deletar o usuário', async()=>{
            res=await request(app).delete(`/usuarios/${usuarioId2}`).set('Authorization', `Bearer ${token}`);
        });
        then('a conta não deve ser removida', async()=>{
            q= await sequelize.query('SELECT * FROM usuarios WHERE usuarioId=?', {replacements: [usuarioId2], type: QueryTypes.SELECT});
            expect(q.length).toBe(1);
        });
        and('o código retornado deve ser 404', ()=>expect(res.status).toBe(404));
    });

    // PUT
    test('Alterar o próprio usuário (role: usuário)', ({when, given, and, then})=>{
        given(/^que estou autenticado como (.*)$/, async (id)=>{
            usuarioId=id;
            q=await sequelize.query('SELECT usuarioId FROM usuarios WHERE usuarioId = ?', {replacements: [id], type: QueryTypes.SELECT});
            if (q.length===0){
                await sequelize.query('DELETE FROM usuarios WHERE email=?', {replacements: ['teste@gmail.com']});
                await sequelize.query('INSERT INTO usuarios (nome, email, senha, usuarioId) VALUES (?, ?, ?, ?)', {replacements: ['teste', 'teste@gmail.com', '123', id]});
            }
            token=jwt.sign({usuarioId}, process.env.JWT_SECRET, {expiresIn: '5m'});
        });
        and(/^não existe email (.*)$/, async(e)=>{
            email=e;
            await sequelize.query('DELETE FROM usuarios WHERE email=?', {replacements: [e]});
        });
        when(/^altero nome para (.*), senha para (.*) e email para (.*)$/, async(n, s, e)=>{
            nome=n; senha=s; email=e;
            res= await request(app).put(`/usuarios/${usuarioId}`).set('Authorization', `Bearer ${token}`).send({
                nome, senha, email
            });
        });
        then('as alterações devem ser realizadas', async()=>{
            q=await sequelize.query('SELECT * FROM usuarios WHERE nome=? AND senha=? AND email=? AND usuarioId=?', {replacements: [nome, senha, email, usuarioId]});
            expect(q.length).toBe(1);
        });
        and('o código retornado deve ser 200', ()=>expect(res.status).toBe(200));
    });

    test('Alterar usuário com conflito (qualquer role)', ({when, given, then, and})=>{
        given(/^que existe usuário (.*)$/, async(id)=>{
            usuarioId=id;
            q=await sequelize.query('SELECT * FROM usuarios WHERE usuarioId=?', {replacements: [id], type: QueryTypes.SELECT});
            if (q.length===0){
                await sequelize.query('DELETE FROM usuarios WHERE email=?', {replacements: ['emailinicial@gmail.com']});
                await sequelize.query('INSERT INTO usuarios (nome, usuarioId, email, senha) VALUES (?, ?, ?, ?)', {replacements: ['teste', id, 'emailinicial@gmail.com', '123']});
            }
        });
        and(/^um email (.*) não pertencente ao usuário$/, async(e)=>{
            email=e;
            q=await sequelize.query('SELECT * FROM usuarios WHERE email=?', {replacements: [e], type: QueryTypes.SELECT});
            if (q.length===0){
                await sequelize.query('INSERT INTO usuarios (nome, email, senha) VALUES (?, ?, ?)', {replacements: ['teste', e, '123']});
            }
        });
        when(/^altero email para (.*)$/, async(e)=>{
            res=await request(app).put(`/usuarios/${usuarioId}`).send({
                email: e
            });
        });
        then('a alteração não deve ser realizada', async()=>{
            q=await sequelize.query('SELECT * FROM usuarios WHERE email=? AND usuarioId=?', {replacements: [email, usuarioId], type: QueryTypes.SELECT});
            expect(q.length).toBe(0);
        });
        and('o código retornado deve ser 409', ()=>expect(res.status).toBe(409));
    });

    test('Alterar o próprio id (role: usuário)', ({when, given, then, and})=>{
        given(/^que estou autenticado como (.*)$/, async (id)=>{
            usuarioId=id;
            q=await sequelize.query('SELECT usuarioId FROM usuarios WHERE usuarioId = ?', {replacements: [id], type: QueryTypes.SELECT});
            if (q.length===0){
                await sequelize.query('DELETE FROM usuarios WHERE email=?', {replacements: ['teste@gmail.com']});
                await sequelize.query('INSERT INTO usuarios (nome, email, senha, usuarioId) VALUES (?, ?, ?, ?)', {replacements: ['teste', 'teste@gmail.com', '123', id]});
            }
            token=jwt.sign({usuarioId}, process.env.JWT_SECRET, {expiresIn: '5m'});
        });
        when(/^tento alterar meu id para (.*)$/, async(id)=>{
            res=await request(app).put(`/usuarios/${usuarioId}`).set('Authorization', `Bearer ${token}`).send({
                usuarioId: id
            })
        });
        then('a alteração não deve ser realizada', async()=>{

        });
        and('o código retornado deve ser 403', ()=>expect(res.status).toBe(403));
    });

    test('Alterar outro usuário (role: usuário)', ({when, given, then, and})=>{
        given(/^que estou autenticado como (.*)$/, async (id)=>{
            q=await sequelize.query('SELECT usuarioId FROM usuarios WHERE usuarioId = ?', {replacements: [id], type: QueryTypes.SELECT});
            if (q.length===0){
                await sequelize.query('DELETE FROM usuarios WHERE email=?', {replacements: ['teste@gmail.com']});
                await sequelize.query('INSERT INTO usuarios (nome, email, senha, usuarioId) VALUES (?, ?, ?, ?)', {replacements: ['teste', 'teste@gmail.com', '123', id]});
            }
            token=jwt.sign({usuarioId: id}, process.env.JWT_SECRET, {expiresIn: '5m'});
        });
        and(/^existe outro usuário (.*)$/, async(id)=>{
            usuarioId2=id;
            q=await sequelize.query('SELECT * FROM usuarios WHERE usuarioId=?', {replacements: [id], type: QueryTypes.SELECT});
            if (q.length===0){
                await sequelize.query('DELETE FROM usuarios WHERE email=?', {replacements: ['usuariodois@gmail.com']});
                await sequelize.query('INSERT INTO usuarios (nome, usuarioId, email, senha) VALUES (?, ?, ?, ?)', {replacements: ['teste', id, 'usuariodois@gmail.com', '123']});
                email='usuariodois@gmail.com';
            }
            else{
                email=q[0].email;
            }
        });
        when(/^tento alterar seu id para (.*)$/, async(id)=>{
            res=await request(app).put(`/usuarios/${usuarioId2}`).set('Authorization', `Bearer ${token}`).send({
                usuarioId: id
            });
            usuarioId=id;
        });
        and(/^seu nome para (.*)$/, async(n)=>{
            res2=await request(app).put(`/usuarios/${usuarioId2}`).set('Authorization', `Bearer ${token}`).send({
                nome: n
            });
            nome=n;
        });
        and(/^sua senha para (.*)$/, async(s)=>{
            res3=await request(app).put(`/usuarios/${usuarioId2}`).set('Authorization', `Bearer ${token}`).send({
                senha: s
            });
            senha=s;
        });
        and(/^seu email para (.*)$/, async(e)=>{
            res4=await request(app).put(`/usuarios/${usuarioId2}`).set('Authorization', `Bearer ${token}`).send({
                email: e
            });
            email=e;
        })
        then('nenhuma alteração deve ser realizada', async()=>{
            q=await sequelize.query('SELECT * FROM usuarios WHERE nome=? AND senha=? AND email=? AND usuarioId=?', {replacements: [nome, senha, email, usuarioId], type: QueryTypes.SELECT});
            expect(q.length).toBe(0);
        });
        and('o código retornado deve ser 404', ()=>{
            expect(res.status).toBe(404);
            expect(res2.status).toBe(404);
            expect(res3.status).toBe(404);
            expect(res4.status).toBe(404);
        });
    });

    test('Alterar qualquer usuário (role: admin)', ({when, given, then, and})=>{
        given(/^que estou autenticado como admin (.*)$/, async (id)=>{
            adminId=id;
            q=await sequelize.query('SELECT usuarioId FROM usuarios WHERE usuarioId = ?', {replacements: [id], type: QueryTypes.SELECT});
            if (q.length===0){
                await sequelize.query('DELETE FROM usuarios WHERE email=?', {replacements: ['teste@gmail.com']});
                await sequelize.query('INSERT INTO usuarios (nome, email, senha, usuarioId) VALUES (?, ?, ?, ?)', {replacements: ['teste', 'teste@gmail.com', '123', id]});
            }
            token=jwt.sign({adminId: id}, process.env.JWT_SECRET, {expiresIn: '5m'});
        });
        and(/^existe outro usuário (.*)$/, async(id)=>{
            usuarioId2=id;
            q=await sequelize.query('SELECT * FROM usuarios WHERE usuarioId=?', {replacements: [id], type: QueryTypes.SELECT});
            if (q.length===0){
                await sequelize.query('DELETE FROM usuarios WHERE email=?', {replacements: ['usuariodois@gmail.com']});
                await sequelize.query('INSERT INTO usuarios (nome, usuarioId, email, senha) VALUES (?, ?, ?, ?)', {replacements: ['teste', id, 'usuariodois@gmail.com', '123']});
                email='usuariodois@gmail.com';
            }
            else{
                email=q[0].email;
            }
        });
        and(/^não existe email (.*)$/, async(e)=>{
            await sequelize.query('DELETE FROM usuarios WHERE email=?', {replacements: [e]});
        });
        when(/^tento alterar seu id para (.*)$/, async(id)=>{
            res=await request(app).put(`/usuarios/${usuarioId2}`).set('Authorization', `Bearer ${token}`).send({
                usuarioId: id
            });
            usuarioId=id;
        });
        and(/^seu nome para (.*)$/, async(n)=>{
            res2=await request(app).put(`/usuarios/${usuarioId2}`).set('Authorization', `Bearer ${token}`).send({
                nome: n
            });
            nome=n;
        });
        and(/^sua senha para (.*)$/, async(s)=>{
            res3=await request(app).put(`/usuarios/${usuarioId2}`).set('Authorization', `Bearer ${token}`).send({
                senha: s
            });
            senha=s;
        });
        and(/^seu email para (.*)$/, async(e)=>{
            res4=await request(app).put(`/usuarios/${usuarioId2}`).set('Authorization', `Bearer ${token}`).send({
                email: e
            });
            email=e;
        })
        then('todas as alterações devem ser realizadas', async()=>{
            q=await sequelize.query('SELECT * FROM usuarios WHERE nome=? AND senha=? AND email=? AND usuarioId=?', {replacements: [nome, senha, email, usuarioId], type: QueryTypes.SELECT});
            expect(q.length).toBe(1);
        });
        and('o código retornado deve ser 200', ()=>{
            expect(res.status).toBe(200);
            expect(res2.status).toBe(200);
            expect(res3.status).toBe(200);
            expect(res4.status).toBe(200);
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
