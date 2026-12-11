
const { loadFeature, defineFeature } = require('jest-cucumber');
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
        let token, q;

        given(/^que estou autenticado como (.*)$/, async (id)=>{
            usuarioId=id;

            await sequelize.query(
                'DELETE FROM usuarios WHERE email=? OR usuarioId=?',
                {replacements: ['teste@gmail.com', usuarioId]}
            );

            await sequelize.query(
                'INSERT INTO usuarios (nome, email, senha, usuarioId) VALUES (?, ?, ?, ?)',
                {replacements: ['teste', 'teste@gmail.com', '123', usuarioId]}
            );

            token=jwt.sign(
                {usuarioId, role: 'user'},
                process.env.JWT_SECRET,
                {expiresIn: '5m'}
            );
        });

        and(/^existe uma categoria (.*)$/, async (id)=>{
            categoriaId=id;

            await sequelize.query('DELETE FROM categorias WHERE nome=?', {replacements: ['teste']});
            await sequelize.query('INSERT INTO categorias (nome, categoriaId) VALUES (?, ?)',{replacements: ['teste', categoriaId]});
        });

        when(/^tento cadastrar o item (.*), de data (.*) e imagem (.*)$/, async (n, d, i)=>{
            nome=n;
            data=d;
            res = await request(app)
            .post('/itens')
            .set('Authorization', `Bearer ${token}`)
            .field('nome', nome)
            .field('data', data)
            .field('categoriaId', categoriaId)
            .attach('imagem', Buffer.from(i), i);
            urlImagem=res.body.urlImagem;
        });

        then('o item deve estar cadastrado com seus respectivos dados', async ()=>{
            q=await sequelize.query(
                'SELECT * FROM itens WHERE nome=? AND date(data)=date(?) AND urlImagem=? AND categoriaId=? AND usuarioId=?',
                {
                    replacements: [nome, data, urlImagem, categoriaId, usuarioId],
                    type: QueryTypes.SELECT
                }
            );

            expect(q.length).toBe(1);
        });

        and('o código retornado deve ser 201', ()=>{
            expect(res.status).toBe(201);
        });
    });


    test('Criação do item sem autenticação', ({when, given, then, and})=>{
        let token, q, categoria;

        given('que não estou autenticado', ()=>{
            token=undefined;
        });

        and(/^existe uma categoria (.*)$/, async (c)=>{
            categoria=c;

            q=await sequelize.query(
                'SELECT * FROM categorias WHERE nome=?',
                {
                    replacements: [categoria],
                    type: QueryTypes.SELECT
                }
            );

            if(q.length===0){
                await sequelize.query(
                    'INSERT INTO categorias (nome) VALUES (?)',
                    {replacements: [categoria]}
                );
            }

            q=await sequelize.query(
                'SELECT categoriaId FROM categorias WHERE nome=?',
                {
                    replacements: [categoria],
                    type: QueryTypes.SELECT
                }
            );

            categoriaId=q[0].categoriaId;
        });

        when(/^tento cadastrar o item (.*), de data (.*) e imagem (.*)$/, async (n, d, i)=>{
            nome=n;
            data=d;
            urlImagem=i;

            await sequelize.query(
                'DELETE FROM itens WHERE nome=? AND data=? AND urlImagem=? AND categoriaId=?',
                {
                    replacements: [nome, data, urlImagem, categoriaId]
                }
            );

            res=await request(app)
                .post('/itens')
                .send({
                    nome,
                    data,
                    urlImagem,
                    categoriaId
                });
        });

        then('o item não deve ser cadastrado', async ()=>{
            q=await sequelize.query(
                'SELECT * FROM itens WHERE nome=? AND data=? AND urlImagem=? AND categoriaId=?',
                {
                    replacements: [nome, data, urlImagem, categoriaId],
                    type: QueryTypes.SELECT
                }
            );

            expect(q.length).toBe(0);
        });

        and('o código retornado deve ser 401', ()=>{
            expect(res.status).toBe(401);
        });
    });


    test('Remoção do próprio item (role: usuário)', ({when, given, then, and})=>{
        let token, q;

        given(/^que estou autenticado como (.*)$/, async (id)=>{
            usuarioId=id;

            await sequelize.query(
                'DELETE FROM usuarios WHERE email=? OR usuarioId=?',
                {replacements: ['teste@gmail.com', usuarioId]}
            );

            await sequelize.query(
                'INSERT INTO usuarios (nome, email, senha, usuarioId) VALUES (?, ?, ?, ?)',
                {replacements: ['teste', 'teste@gmail.com', '123', usuarioId]}
            );

            token=jwt.sign(
                {usuarioId, role: 'user'},
                process.env.JWT_SECRET,
                {expiresIn: '5m'}
            );
        });

        and(/^existe um item (.*) que pertence a mim$/, async (id)=>{
            itemId=id;

            await sequelize.query(
                'DELETE FROM itens WHERE itemId=?',
                {replacements: [itemId]}
            );

            await sequelize.query(
                'INSERT INTO itens (itemId, nome, data, descricao, urlImagem, categoriaId, usuarioId) VALUES (?, ?, ?, ?, ?, ?, ?)',
                {
                    replacements: [
                        itemId,
                        'teste',
                        '2026-10-10',
                        'Descrição de teste',
                        'https://exemplo.com/imagem.png',
                        null,
                        usuarioId
                    ]
                }
            );
        });

        when('tento deletar o item', async ()=>{
            res=await request(app)
                .delete(`/itens/${itemId}`)
                .set('Authorization', `Bearer ${token}`);
        });

        then('o item deve ser removido', async ()=>{
            q=await sequelize.query(
                'SELECT * FROM itens WHERE itemId=?',
                {
                    replacements: [itemId],
                    type: QueryTypes.SELECT
                }
            );

            expect(q.length).toBe(0);
        });

        and('o código retornado deve ser 200', ()=>{
            expect(res.status).toBe(200);
        });
    });


    test('Remoção de item de outro usuário (role: usuário)', ({when, given, then, and})=>{
        let token, q, usuarioId2;

        given(/^que estou autenticado como (.*)$/, async (id)=>{
            usuarioId=id;

            await sequelize.query(
                'DELETE FROM usuarios WHERE email=? OR usuarioId=?',
                {replacements: ['teste@gmail.com', usuarioId]}
            );

            await sequelize.query(
                'INSERT INTO usuarios (nome, email, senha, usuarioId) VALUES (?, ?, ?, ?)',
                {replacements: ['teste', 'teste@gmail.com', '123', usuarioId]}
            );

            token=jwt.sign(
                {usuarioId},
                process.env.JWT_SECRET,
                {expiresIn: '5m'}
            );
        });

        and(/^existe um item (.*) que pertence a outro usuário (.*)$/, async (id, id2)=>{
            itemId=id;
            usuarioId2=id2;

            await sequelize.query(
                'DELETE FROM usuarios WHERE email=? OR usuarioId=?',
                {replacements: ['teste2@gmail.com', usuarioId2]}
            );

            await sequelize.query(
                'INSERT INTO usuarios (nome, email, senha, usuarioId) VALUES (?, ?, ?, ?)',
                {replacements: ['teste2', 'teste2@gmail.com', '123', usuarioId2]}
            );

            await sequelize.query(
                'DELETE FROM itens WHERE itemId=?',
                {replacements: [itemId]}
            );

            await sequelize.query(
                'INSERT INTO itens (itemId, nome, data, descricao, urlImagem, categoriaId, usuarioId) VALUES (?, ?, ?, ?, ?, ?, ?)',
                {
                    replacements: [
                        itemId,
                        'teste',
                        '2026-10-10',
                        'Descrição de teste',
                        'https://exemplo.com/imagem.png',
                        null,
                        usuarioId2
                    ]
                }
            );
        });

        when('tento deletar o item', async ()=>{
            res=await request(app)
                .delete(`/itens/${itemId}`)
                .set('Authorization', `Bearer ${token}`);
        });

        then('o item não deve ser removido', async ()=>{
            q=await sequelize.query(
                'SELECT * FROM itens WHERE itemId=?',
                {
                    replacements: [itemId],
                    type: QueryTypes.SELECT
                }
            );

            expect(q.length).toBe(1);
        });

        and('o código retornado deve ser 401', ()=>{
            expect(res.status).toBe(401);
        });
    });


    test('Remoção de qualquer item (role: admin)', ({when, given, then, and})=>{
        let token, q, adminId, usuarioId2;

        given(/^que estou autenticado como admin (.*)$/, async (id)=>{
            adminId=id;

            await sequelize.query(
                'DELETE FROM usuarios WHERE email=? OR usuarioId=?',
                {replacements: ['admin@gmail.com', adminId]}
            );

            await sequelize.query(
                'INSERT INTO usuarios (nome, email, senha, usuarioId, role) VALUES (?, ?, ?, ?, ?)',
                {replacements: ['admin', 'admin@gmail.com', '123', adminId, 'admin']}
            );

            token=jwt.sign(
                {usuarioId: adminId, role: 'admin'},
                process.env.JWT_SECRET,
                {expiresIn: '5m'}
            );
        });

        and(/^existe um item (.*)$/, async (id)=>{
            itemId=id;
            usuarioId2=2;

            await sequelize.query(
                'DELETE FROM usuarios WHERE email=? OR usuarioId=?',
                {replacements: ['teste2@gmail.com', usuarioId2]}
            );

            await sequelize.query(
                'INSERT INTO usuarios (nome, email, senha, usuarioId) VALUES (?, ?, ?, ?)',
                {replacements: ['teste2', 'teste2@gmail.com', '123', usuarioId2]}
            );

            await sequelize.query(
                'DELETE FROM itens WHERE itemId=?',
                {replacements: [itemId]}
            );

            await sequelize.query(
                'INSERT INTO itens (itemId, nome, data, descricao, urlImagem, categoriaId, usuarioId) VALUES (?, ?, ?, ?, ?, ?, ?)',
                {
                    replacements: [
                        itemId,
                        'teste',
                        '2026-10-10',
                        'Descrição de teste',
                        'https://exemplo.com/imagem.png',
                        null,
                        usuarioId2
                    ]
                }
            );
        });

        when('tento deletar o item', async ()=>{
            res=await request(app)
                .delete(`/itens/${itemId}`)
                .set('Authorization', `Bearer ${token}`);
        });

        then('o item deve ser removido', async ()=>{
            q=await sequelize.query(
                'SELECT * FROM itens WHERE itemId=?',
                {
                    replacements: [itemId],
                    type: QueryTypes.SELECT
                }
            );

            expect(q.length).toBe(0);
        });

        and('o código retornado deve ser 200', ()=>{
            expect(res.status).toBe(200);
        });
    });


    test('Remoção de qualquer item (não autenticado)', ({when, given, then, and})=>{
        let token, q, usuarioId2;

        given(/^que não estou autenticado$/, async ()=>{
            token=undefined;
        });

        and(/^existe um item (.*)$/, async (id)=>{
            itemId=id;
            usuarioId2=1;

            q=await sequelize.query(
                'SELECT * FROM usuarios WHERE usuarioId=?',
                {
                    replacements: [usuarioId2],
                    type: QueryTypes.SELECT
                }
            );

            if(q.length===0){
                await sequelize.query(
                    'INSERT INTO usuarios (nome, email, senha, usuarioId) VALUES (?, ?, ?, ?)',
                    {replacements: ['teste', 'teste@gmail.com', '123', usuarioId2]}
                );
            }

            await sequelize.query(
                'DELETE FROM itens WHERE itemId=?',
                {replacements: [itemId]}
            );

            await sequelize.query(
                'INSERT INTO itens (itemId, nome, data, descricao, urlImagem, categoriaId, usuarioId) VALUES (?, ?, ?, ?, ?, ?, ?)',
                {
                    replacements: [
                        itemId,
                        'teste',
                        '2026-10-10',
                        'Descrição de teste',
                        'https://exemplo.com/imagem.png',
                        null,
                        usuarioId2
                    ]
                }
            );
        });

        when('tento deletar o item', async ()=>{
            res=await request(app)
                .delete(`/itens/${itemId}`)
                .set('Authorization', `Bearer ${token}`);
        });

        then('o item não deve ser removido', async ()=>{
            q=await sequelize.query(
                'SELECT * FROM itens WHERE itemId=?',
                {
                    replacements: [itemId],
                    type: QueryTypes.SELECT
                }
            );

            expect(q.length).toBe(1);
        });

        and('o código retornado deve ser 401', ()=>{
            expect(res.status).toBe(401);
        });
    });
});
