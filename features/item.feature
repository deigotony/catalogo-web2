# language: pt
Funcionalidade: Funcionalidades de item

Esquema do Cenário: Criação de item válido como usuário
    Dado que estou autenticado como <usuarioId>
    E existe uma categoria <categoriaId>
    Quando tento cadastrar o item <nome>, de data <data> e imagem <imagem>
    Então o item deve estar cadastrado com seus respectivos dados
    E o código retornado deve ser 201

    Exemplos:
        |categoriaId|usuarioId|nome|data|imagem|
        |1|1|nike|2026-10-10|sla.png|

Esquema do Cenário: Criação do item sem autenticação
    Dado que não estou autenticado
    E existe uma categoria <categoria>
    Quando tento cadastrar o item <nome>, de data <data> e imagem <imagem>
    Então o item não deve ser cadastrado
    E o código retornado deve ser 401

    Exemplos:
        |categoria|nome|data|imagem|
        |tenis|nike|2026-10-10|sla.png|

Esquema do Cenário: Remoção do próprio item (role: usuário)
    Dado que estou autenticado como <usuarioId>
    E existe um item <itemId> que pertence a mim
    Quando tento deletar o item
    Então o item deve ser removido
    E o código retornado deve ser 201

    Exemplos:
        |usuarioId|itemId|
        |1|1|

Esquema do Cenário: Remoção de item de outro usuário (role: usuário)
    Dado que estou autenticado como <usuarioId1>
    E existe um item <itemId> que pertence a outro usuário <usuarioId2>
    Quando tento deletar o item
    Então o item não deve ser removido
    E o código retornado deve ser 401

    Exemplos:
        |usuarioId1|usuarioId2|itemId|
        |1|2|2|

Esquema do Cenário: Remoção de qualquer item (role: admin)
    Dado que estou autenticado como admin <adminId>
    E existe um item <itemId>
    Quando tento deletar o item
    Então o item deve ser removido
    E o código retornado deve ser 201

    Exemplos:
        |adminId|itemId|
        |1|1|

Esquema do Cenário: Remoção de qualquer item (não autenticado)
    Dado que não estou autenticado
    E existe um item <itemId>
    Quando tento deletar o item
    Então o item não deve ser removido
    E o código retornado deve ser 401

    Exemplos:
        |itemId|
        |1|