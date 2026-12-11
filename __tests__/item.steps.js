/*const { loadFeature, defineFeature } = require('jest-cucumber');
require('dotenv').config();
const feature = loadFeature('features/item.feature');
const {QueryTypes}=require('sequelize');
const app=require('../src/app');
const request=require("supertest");
//jest.setTimeout(10000);
const sequelize=require("../src/config/database");
const jwt=require('jsonwebtoken');
// fazer testes com usuario autenticado
defineFeature(feature, (test)=>{
    beforeAll(async ()=>{
        await sequelize.authenticate();
        await sequelize.sync();
    });
    let usuarioId, categoriaId, nome, data, urlImagem, res, itemId;
    test('Criação de item válido como usuário', ({when, given, and, then})=>{
        given(/^que estou autenticado como (.*)$/, async (id)=>{
            usuarioId=id;
            q=await sequelize.query('SELECT usuarioId FROM usuarios WHERE usuarioId = ?', {replacements: [id], type: QueryTypes.SELECT});
            if (q.length===0){
                await sequelize.query('DELETE FROM usuarios WHERE email=?', {replacements: ['teste@gmail.com']});
                await sequelize.query('INSERT INTO usuarios (nome, email, senha, usuarioId) VALUES (?, ?, ?, ?)', {replacements: ['teste', 'teste@gmail.com', '123', id]});
            }
            token=jwt.sign({usuarioId}, process.env.JWT_SECRET, {expiresIn: '5m'});
        });
        and(/^existe uma categoria (.*)$/, async (id)=>{
            categoriaId=id;
            q=await sequelize.query('SELECT * FROM categorias WHERE categoriaId=?', {replacements: [id], type: QueryTypes.SELECT});
            if (q.length===0){
                await sequelize.query('DELETE FROM categorias WHERE nome=?', {replacements: ['teste']});
                await sequelize.query('INSERT INTO categorias (nome, categoriaId) VALUES (?, ?)', {replacements: ['teste', id]});
            }
        });
        when(/^tento cadastrar o item (.*), de data (.*) e imagem (.*)$/, async(n, d, i)=>{
            nome=n;
            data=d;
            urlImagem=i;
            res=await request(app).post('/itens').set('Authorization', `Bearer ${token}`).send({
                nome, data, urlImagem, categoriaId, usuarioId
            });
        });
        then('o item deve estar cadastrado com seus respectivos dados', async ()=>{
            q=await sequelize.query('SELECT * FROM itens WHERE nome=? AND data=? AND urlImagem=? AND categoriaId=? AND usuarioId=?', {replacements: [nome, data, urlImagem, categoriaId, usuarioId], type: QueryTypes.SELECT});
            expect(q.length).toBe(1);
        });
        
        and('o código retornado deve ser 201', ()=> expect(res.status).toBe(201));
    });

    test('Criação do item sem autenticação', ({when, given, then, and})=>{
        given('que não estou autenticado', async ()=>{

        });
        and(/^existe uma categoria (.*)$/, async (id)=>{
            categoriaId=id;
            q=await sequelize.query('SELECT * FROM categorias WHERE categoriaId=?', {replacements: [id], type: QueryTypes.SELECT});
            if (q.length===0){
                await sequelize.query('DELETE FROM categorias WHERE nome=?', {replacements: ['teste']});
                await sequelize.query('INSERT INTO categorias (nome, categoriaId) VALUES (?, ?)', {replacements: ['teste', id]});
            }
        });
        when(/^tento cadastrar o item (.*), de data (.*) e imagem (.*)$/, async ()=>{
            nome=n;
            data=d;
            urlImagem=i;
            res=await request(app).post('/itens').send({
                nome, data, urlImagem, categoriaId
            });
        });
        then('o item não deve ser cadastrado', async ()=>{
            q=await sequelize.query('SELECT * FROM itens WHERE nome=? AND data=? AND urlImagem=? AND categoriaId=? AND usuarioId=?', {replacements: [nome, data, urlImagem, categoriaId, usuarioId], type: QueryTypes.SELECT});
            expect(q.length).toBe(1);
        });
        and('o código retornado deve ser 401', ()=>expect(res.status).toBe(401));
    })

    test('Remoção do próprio item (role: usuário)', ({when, given, then, and})=>{
        given(/^que estou autenticado como (.*)$/, async (id)=>{
            usuarioId=id;
            q=await sequelize.query('SELECT usuarioId FROM usuarios WHERE usuarioId = ?', {replacements: [id], type: QueryTypes.SELECT});
            if (q.length===0){
                await sequelize.query('DELETE FROM usuarios WHERE email=?', {replacements: ['teste@gmail.com']});
                await sequelize.query('INSERT INTO usuarios (nome, email, senha, usuarioId) VALUES (?, ?, ?, ?)', {replacements: ['teste', 'teste@gmail.com', '123', id]});
            }
            token=jwt.sign({usuarioId}, process.env.JWT_SECRET, {expiresIn: '5m'});
        });
        and(/^existe um item (.*) que pertence a mim$/, (id)=>{
            itemId=id;
        });
        when('tento deletar o item', async ()=>{

        });
        then('o item deve ser removido', ()=>{

        });
        and('o código retornado deve ser 201', ()=>{

        });
    });

    test('Remoção de item de outro usuário (role: usuário)', ({when, given, then, and})=>{
        given(/^que estou autenticado como (.*)$/, async (id)=>{
            usuarioId=id;
            q=await sequelize.query('SELECT usuarioId FROM usuarios WHERE usuarioId = ?', {replacements: [id], type: QueryTypes.SELECT});
            if (q.length===0){
                await sequelize.query('DELETE FROM usuarios WHERE email=?', {replacements: ['teste@gmail.com']});
                await sequelize.query('INSERT INTO usuarios (nome, email, senha, usuarioId) VALUES (?, ?, ?, ?)', {replacements: ['teste', 'teste@gmail.com', '123', id]});
            }
            token=jwt.sign({usuarioId}, process.env.JWT_SECRET, {expiresIn: '5m'});
        });
        and(/^existe um item (.*) que pertence a outro usuário (.*)$/, (id, id2)=>{
            itemId=id;
            let usuarioId2=id2;
        });
        when('tento deletar o item', async ()=>{

        });
        then('o item não deve ser removido', ()=>{

        });
        and('o código retornado deve ser 401', ()=>{

        });
    });

    test('Remoção de qualquer item (role: admin)', ({when, given, then, and})=>{
        given(/^que estou autenticado como admin (.*)$/, async (id)=>{
            adminId=id;
            q=await sequelize.query('SELECT usuarioId FROM usuarios WHERE usuarioId = ?', {replacements: [id], type: QueryTypes.SELECT});
            if (q.length===0){
                await sequelize.query('DELETE FROM usuarios WHERE email=?', {replacements: ['teste@gmail.com']});
                await sequelize.query('INSERT INTO usuarios (nome, email, senha, usuarioId) VALUES (?, ?, ?, ?)', {replacements: ['teste', 'teste@gmail.com', '123', id]});
            }
            token=jwt.sign({id}, process.env.JWT_SECRET, {expiresIn: '5m'});
        });
        and(/^existe um item (.*)$/, (id)=>{
            itemId=id;
        });
        when('tento deletar o item', async ()=>{

        });
        then('o item deve ser removido', ()=>{

        });
        and('o código retornado deve ser 201', ()=>{

        });
    });

    test('Remoção de qualquer item (não autenticado)', ({when, given, then, and})=>{
        given(/^que não estou autenticado$/, async ()=>{
            
        });
        and(/^existe um item (.*)$/, (id)=>{
            itemId=id;
        });
        when('tento deletar o item', async ()=>{

        });
        then('o item não deve ser removido', ()=>{

        });
        and('o código retornado deve ser 401', ()=>{

        });
    });
});
*/