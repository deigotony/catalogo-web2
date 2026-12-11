// não deleta isso pfv

let item;
async function mostrarItens(){
    const resposta=await fetch('/itens'); // pega o json dos itens pelo express
    const itens=await resposta.json();
    for (let i=0; i<itens.length; i++){
        item=itens[i];
        const novoItem=criarCard();
        novoItem.id=item.itemId;
        document.getElementById("catalogo").appendChild(novoItem);
    }
}
function criarCard(){
    const card=document.createElement("div");
    card.classList.add("card");
    card.setAttribute("style", "width:250px");

    const imagem=document.createElement("img");
    imagem.classList.add("card-img-top");
    imagem.setAttribute("src", item.urlImagem);
    imagem.setAttribute("style", "height:130px");

    const body=document.createElement("div");
    body.classList.add("card-body");
    body.setAttribute("style", "height:200px");

    const titulo=document.createElement("div");
    titulo.classList.add("card-title");
    titulo.textContent=item.nome;

    const texto=document.createElement("div");
    texto.classList.add("card-text");
    texto.classList.add("h6");
    texto.textContent=item.descricao;

    const botao=document.createElement("div");
    botao.classList.add("card-text");
    botao.classList.add("h6");
    const nomeCategoria = item.Categorium?.nome;
    botao.textContent="Categoria: " + (nomeCategoria || "Sem categoria");
    botao.setAttribute("href", 'catalogo/'+item.itemId);

    const botao2=document.createElement("a");
    botao2.classList.add("btn");
    botao2.classList.add("btn-primary");
    const nomeUsuario = item.Usuario.nome;
    botao2.textContent="Usuário: " + (nomeUsuario);
    botao2.setAttribute("href", 'catalogo/'+item.itemId);

    body.appendChild(titulo);
    body.appendChild(texto);
    body.appendChild(botao);
    body.appendChild(botao2);
    
    card.appendChild(imagem);
    card.appendChild(body);
        
    return card;
}
mostrarItens();