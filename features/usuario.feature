# language: pt
Funcionalidade: Funcionalidades de usuário
Esquema do Cenário: Cadastro de usuário válido
    Dado que não estou autenticado
    E não existe usuário <email>
    Quando tento cadastrar email <email>, senha <senha> e nome <nome>
    Então a conta deve ser criada
    E o código retornado deve ser 201
    Exemplos:
        |nome|email|senha|
        |teste|teste@gmail.com|123|

Esquema do Cenário: Cadastro de usuário já existente
    Dado que não estou autenticado
    E existe um usuário <email>
    Quando tento cadastrar email <email>
    Então a conta não deve ser criada
    E o código retornado deve ser erro 409

    Exemplos:
        |email|
        |teste@gmail.com|

Esquema do Cenário: Login de usuário válido
    Dado que não estou autenticado
    E existe um usuário <email> com senha <senha>
    Quando faço login com email <email> e senha <senha>
    Então devo estar autenticado com email e senha informados
    E o código retornado deve ser 200

    Exemplos:
        |email|senha|
        |teste@gmail.com|123|

Esquema do Cenário: Login de usuário com senha incorreta
    Dado que não estou autenticado
    E existe um usuário <email> com senha <senha1>
    Quando faço login <email> com senha <senha2>
    Então não devo estar autenticado
    E o código retornado deve ser erro 401

    Exemplos:
        |email|senha1|senha2|
        |teste@gmail.com|123|321|

Esquema do Cenário: Login de usuário inexistente
    Dado que não estou autenticado
    E não existe um usuário <email>
    Quando faço login <email>
    Então não devo estar autenticado
    E o código retornado deve ser 401

    Exemplos:
        |email|
        |teste@gmail.com|        


# Testes de autenticação JWT

Cenário: Consultar usuário autenticado com token válido
    Dado que estou autenticado
    Quando acesso meus dados
    Então meus dados devem ser retornados
    E o código retornado deve ser 200

Cenário: Consultar usuário sem token
    Dado que não estou autenticado
    Quando acesso meus dados
    Então o acesso deve ser negado
    E o código retornado deve ser 401

Cenário: Consultar usuário com token inválido
    Dado que possuo um token inválido
    Quando acesso meus dados
    Então o acesso deve ser negado
    E o código retornado deve ser 401

Cenário: Consultar usuário com token expirado
    Dado que possuo um token expirado
    Quando acesso meus dados
    Então o acesso deve ser negado
    E o código retornado deve ser 401
