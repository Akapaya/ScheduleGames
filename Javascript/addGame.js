import { addGame } from "./databaseService.js";

const ul = document.querySelector("#listaTags");
const inputTag = document.querySelector("#inputTag");
const form = document.querySelector(".card");

// Lista que armazena apenas as tags digitadas pelo usuário
const tagsList = [];

// 1. Lógica das Tags (Adicionar ao pressionar Enter)
inputTag.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        e.preventDefault(); 
        const valor = inputTag.value.trim();
        
        // Verifica se não está vazio e se já não existe na lista de tags
        if (valor && !tagsList.includes(valor)) {
            tagsList.push(valor);
            inputTag.value = ""; 
            renderizarTags(); 
        }
    }
});

// Função para desenhar as tags na tela com o botão de excluir
function renderizarTags() {
    ul.innerHTML = "";
    tagsList.forEach((item, i) => {
        const li = document.createElement("li");
        li.innerHTML = `
            <div class="tag-item">
                <span>${item}</span>
                <button type="button" class="btn-delete" data-index="${i}">x</button>
            </div>
        `;
        
        // Evento para remover a tag individualmente
        li.querySelector(".btn-delete").addEventListener("click", () => {
            tagsList.splice(i, 1);
            renderizarTags();
        });
        ul.appendChild(li);
    });
}

// 2. Evento de Envio do Formulário
form.addEventListener("submit", async (e) => {
    e.preventDefault(); 

    // Captura os dados do formulário
    const generoSelecionado = document.getElementById("tipo").value;
    const nome = document.getElementById("nome").value;
    const urlImagem = document.getElementById("img").value;
    const dataLancamento = document.querySelector('input[type="date"]').value;
    const plataforma = document.getElementById("escolha").value;
    const descricao = document.getElementById("Texto").value;

    // Monta o objeto separando Gênero de Tags
    const game = {
        name: nome,
        image: urlImagem,
        releaseDate: dataLancamento,
        genre: generoSelecionado || "Não definido", // Guarda apenas o valor do Select
        tags: tagsList.length > 0 ? [...tagsList] : [], // Guarda as tags digitadas separadamente
        platform: plataforma,
        description: descricao,
        // rating: assume que selectedRating vem do seu arquivo ui.js
        rating: typeof selectedRating !== 'undefined' ? selectedRating : 0,
        createdAt: Date.now()
    };

    try {
        await addGame(game);
        alert("Game adicionado com sucesso!");
        
        // Limpeza após o sucesso
        tagsList.length = 0; // Limpa o array de tags
        renderizarTags();    // Limpa a lista visual de tags
        form.reset();        // Reseta todos os campos do formulário (incluindo o select)
        
        // Se houver preview de imagem no seu ui.js, reseta ele também
        const preview = document.getElementById("preview");
        if(preview) preview.src = "images/profile.png"; 

    } catch (error) {
        console.error("Erro ao salvar no Firebase:", error);
        alert("Erro ao salvar no banco de dados.");
    }
});