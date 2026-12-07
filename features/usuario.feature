# language: pt
Funcionalidade: Funcionalidades de usuário
Cenário: Cadastro de usuário válido
    Dado que não estou autenticado
    E não existe usuário "<email>"
    Quando insiro o email "<email>"
    E a senha "<senha>"
    Então a conta deve ser criada
    E o código retornado deve ser 200

    Exemplos:
        |email|senha|
        |teste@gmail.com|123|
Cenário: Cadastro de usuário já existente
    Dado que não estou autenticado
    E existe um usuário "<email>"
    Quando insiro email "<email>"
    Então a conta não deve ser criada
    E o código retornado deve ser erro 409

    Exemplos:
        |email|senha|
        |teste@gmail.com|123|
Cenário: Login de usuário válido
    Dado que não estou autenticado
    E existe um usuário "<email>" com senha "<senha>"
    Quando faço login "<email>" com senha "<senha>"
    Então devo estar autenticado com email e senha informados
    E o código retornado deve ser 200

    Exemplos:
        |email|senha|
        |teste@gmail.com|123|
Cenário: Login de usuário com senha incorreta
    Dado que não estou autenticado
    E existe um usuário "<email>" com senha "<senha>"
    Quando faço login "<email>" com senha diferente de "<senha>"
    Então não devo estar autenticado
    E o código retornado deve ser erro 401

    Exemplos:
        |email|senha|
        |teste@gmail.com|123|
Cenário: Login de usuário inexistente
    Dado que não estou autenticado
    E não existe um usuário "<email>"
    Quando faço login "<email>"
    Então não devo estar autenticado
    E o código retornado deve ser 404

    Exemplos:
        |email|senha|
        |teste@gmail.com|123|
        