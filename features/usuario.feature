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

Esquema do Cenário: Cadastro de usuário com dados insuficientes
    Dado que não estou autenticado
    Quando tento cadastrar email <email>, senha <senha> e nome <nome>
    E pelo menos um dos campos está vazio
    Então a conta não deve ser criada
    E o código retornado deve ser 400
    Exemplos:
        |nome|email|senha|
        |teste|teste@gmail.com||
        ||teste@gmail.com|123|
        |teste||123|

Esquema do Cenário: Cadastro com email inválido
    Dado que não estou autenticado
    Quando tento cadastrar email <email>
    E o email não está no formato usuário@domínio.extensão
    Então a conta não deve ser criada
    E o código retornado deve ser 422

    Exemplos:
        |email|
        |teste|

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
    Então devo estar autenticado com o email informado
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
        |teste@gmail.com|     

Esquema do Cenário: Deletar usuário existente
    Dado que estou autenticado como <usuarioId>
    Quando tento deletar minha conta
    Então a conta deve ser removida
    E não devo mais estar autenticado
    E o código retornado deve ser 204
    
    Exemplos:
        |usuarioId|
        |1|

Esquema do Cenário: Deletar outro usuário (role: usuário)
    Dado que estou autenticado como <usuarioId>
    E existe outro usuário <usuarioId2>
    Quando tento deletar o usuário
    Então a conta não deve ser removida
    E o código retornado deve ser 403
    
    Exemplos:
        |usuarioId|usuarioId2|
        |1|2|

Esquema do Cenário: Deletar qualquer usuário (role: admin)
    Dado que estou autenticado como <admin>
    E existe um usuário <usuarioId>
    Quando tento deletar o usuário
    Então a conta deve ser removida
    E o código retornado deve ser 204

    Exemplos:
        |admin|usuarioId|
        |1|2|

Esquema do Cenário: Deletar qualquer usuário (não autenticado)
    Dado que não estou autenticado
    E existe um usuário <usuarioId>
    Quando tento deletar o usuário
    Então a conta não deve ser removida
    E o código retornado deve ser 401

    Exemplos:
        |usuarioId|
        |1|

Esquema do Cenário: Alterar o próprio usuário (role: usuário)
    Dado que estou autenticado como <usuarioId>
    E não existe email <email>
    Quando altero nome para <nome>, senha para <senha> e email para <email>
    Então as alterações devem ser realizadas
    E o código retornado deve ser 500

    Exemplos:
        |usuarioId|nome|email|senha|
        |1|novoNome|novoEmail@gmail.com|novaSenha|

Esquema do Cenário: Alterar usuário com conflito (qualquer role)
    Dado que existe usuário <usuarioId>
    E um email <email> não pertencente ao usuário
    Quando altero email para <email>
    Então a alteração não deve ser realizada
    E o código retornado deve ser 409

    Exemplos:
        |usuarioId|email|
        |1|email@gmail.com|

Esquema do Cenário: Alterar o próprio id (role: usuário)
    Dado que estou autenticado como <usuarioId>
    Quando tento alterar meu id para <novoId>
    Então a alteração não deve ser realizada
    E o código retornado deve ser 403

    Exemplos:
        |usuarioId|novoId|
        |1|2|

Esquema do Cenário: Alterar outro usuário (role: usuário)
    Dado que estou autenticado como <usuarioId>
    E existe outro usuário <usuario2>
    Quando tento alterar seu id para <novoId>
    E seu nome para <novoNome>
    E sua senha para <novaSenha>
    E seu email para <novoEmail>
    Então nenhuma alteração deve ser realizada
    E o código retornado deve ser 403

    Exemplos:
        |usuarioId|usuario2|novoId|novoNome|novaSenha|novoEmail|
        |1|2|3|kebab|123|novoemail@gmail.com|

Esquema do Cenário: Alterar qualquer usuário (role: admin)
    Dado que estou autenticado como admin <adminId>
    E existe outro usuário <usuarioId>
    E não existe email <novoEmail>
    Quando tento alterar seu nome para <novoNome>
    E sua senha para <novaSenha>
    E seu email para <novoEmail>
    E seu id para <novoid>
    Então todas as alterações devem ser realizadas
    E o código retornado deve ser 200

    Exemplos:
        |adminId|usuarioId|novoId|novoNome|novaSenha|novoEmail|
        |1|2|3|kebab|123|novoemail@gmail.com|
