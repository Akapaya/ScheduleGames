// ui.js
let selectedRating = 0;

document.addEventListener("DOMContentLoaded", () => {
    // Lógica do Preview da Imagem
    const profilePic = document.getElementById("preview");
    const inputUrl = document.getElementById("img");

    if (profilePic && inputUrl) {
        inputUrl.addEventListener("input", () => {
            profilePic.src = inputUrl.value;
        });
        //profilePic.onerror = () => {
        //    profilePic.src = "images/profile.png"; // Imagem padrão se o link falhar
        //};
    }

    // Lógica das Estrelas
    const stars = document.querySelectorAll(".star-icon");
    stars.forEach((star, index) => {
        star.addEventListener("click", () => {
            selectedRating = index + 1;
            stars.forEach((s, i) => {
                i <= index ? s.classList.add("ativo") : s.classList.remove("ativo");
            });
        });
    });
});

const m = document.getElementById("modal");
const f = document.getElementById("fechar");
const s = document.getElementById("lista-jogos");

f.addEventListener("click", () => {
   m.close(); 
});
s.addEventListener("click", () => {
    m.showModal();
})

// Criamos a "ponte" para o outro arquivo JS ler o valor
window.getRatingGlobal = () => selectedRating;

// FUNÇÃO GLOBAL PARA PREENCHER O MODAL
window.preencherEAbrirModal = (jogo) => {
   
    const imgModal = document.getElementById("modal-imagem");
    imgModal.src = jogo.image || "caminho/para/imagem-padrao.png"; // Fallback caso não tenha imagem
    imgModal.alt = jogo.name;

    const containerEstrelas = document.getElementById("modal-stars");
    let estrelasHTML = '';
    const rating = jogo.rating || 0;

    for (let i = 1; i <= 5; i++) {
        estrelasHTML += `<span class="star-mini ${i <= rating ? '' : 'off'}">★</span>`;
    }

    containerEstrelas.innerHTML = estrelasHTML;

    document.getElementById("modal-titulo").innerText = jogo.name;
   document.getElementById("modal-tags").innerText = jogo.tags ? (Array.isArray(jogo.tags) ? jogo.tags.join(", ") : jogo.tags) : "Nenhuma tag";
    document.getElementById("modal-genero").innerText = Array.isArray(jogo.genre) ? jogo.genre.join(", ") : jogo.genre;
    document.getElementById("modal-plataforma").innerText = jogo.platform;
    document.getElementById("modal-descricao").innerText = jogo.description || "Sem descrição disponível.";
    
    m.showModal(); // Abre o modal apenas depois de preencher
};