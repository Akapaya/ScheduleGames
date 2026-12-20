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
const modalView = document.getElementById("modal-view");
const editForm = document.getElementById("form-editar-jogo");
const editGenre = document.getElementById("editar-genero");
let selectedGame = null;

f?.addEventListener("click", () => m?.close());

document.getElementById("editar-jogo")?.addEventListener("click", () => {
    if (!selectedGame || !editForm) return;

    document.getElementById("editar-nome").value = selectedGame.name || "";
    document.getElementById("editar-imagem").value = selectedGame.image || "";
    document.getElementById("editar-data-lancamento").value = selectedGame.releaseDate || "";
    const genre = Array.isArray(selectedGame.genre) ? selectedGame.genre[0] : selectedGame.genre;
    const genreValue = String(genre ?? "");
    if (genreValue && !Array.from(editGenre.options).some(option => option.value === genreValue)) {
        const option = document.createElement("option");
        option.value = genreValue;
        option.textContent = `Gênero atual (${genreValue})`;
        editGenre.appendChild(option);
    }
    editGenre.value = genreValue;
    document.getElementById("editar-tags").value = Array.isArray(selectedGame.tags)
        ? selectedGame.tags.join(", ")
        : selectedGame.tags || "";
    document.getElementById("editar-plataforma").value = selectedGame.platform || "";
    document.getElementById("editar-hype").value = String(selectedGame.rating ?? 0);
    document.getElementById("editar-descricao").value = selectedGame.description || "";
    editForm.dataset.gameId = selectedGame.id;
    document.getElementById("excluir-jogo").dataset.gameId = selectedGame.id;

    if (modalView) modalView.hidden = true;
    editForm.hidden = false;
});

document.getElementById("cancelar-edicao")?.addEventListener("click", () => {
    if (editForm) editForm.hidden = true;
    if (modalView) modalView.hidden = false;
});

document.getElementById("adicionar-tag-edicao")?.addEventListener("click", () => {
    const tagSelect = document.getElementById("editar-tag-opcao");
    const tagsInput = document.getElementById("editar-tags");
    const selectedOption = tagSelect.selectedOptions[0];
    if (!selectedOption?.value) return;

    const tags = tagsInput.value.split(",").map(tag => tag.trim()).filter(Boolean);
    if (!tags.some(tag => tag.toLowerCase() === selectedOption.textContent.toLowerCase())) {
        tags.push(selectedOption.textContent);
        tagsInput.value = tags.join(", ");
    }
    tagSelect.value = "";
});

fetch("json/Genres.json")
    .then(response => {
        if (!response.ok) throw new Error(`Falha ao carregar gêneros: ${response.status}`);
        return response.json();
    })
    .then(data => {
        (data.Genres || []).forEach(genre => {
            const value = String(genre.id);
            if (Array.from(editGenre.options).some(option => option.value === value)) return;

            const option = document.createElement("option");
            option.value = value;
            option.textContent = genre.name;
            editGenre.appendChild(option);
        });
    })
    .catch(error => console.error("Não foi possível carregar os gêneros para edição:", error));

// Criamos a "ponte" para o outro arquivo JS ler o valor
window.getRatingGlobal = () => selectedRating;
window.resetGameFormUI = () => {
    selectedRating = 0;
    document.querySelectorAll(".star-icon").forEach(star => star.classList.remove("ativo"));

    const preview = document.getElementById("preview");
    if (preview) preview.src = "img/Canal/Adesivos/Confused.png";
};

// FUNÇÃO GLOBAL PARA PREENCHER O MODAL
window.preencherEAbrirModal = (jogo) => {
    if (!m || !jogo) return;
    selectedGame = jogo;
    if (editForm) editForm.hidden = true;
    if (modalView) modalView.hidden = false;
    if (editForm) editForm.dataset.gameId = jogo.id;
    document.getElementById("excluir-jogo").dataset.gameId = jogo.id;

    const imgModal = document.getElementById("modal-imagem");
    imgModal.src = jogo.image || "";
    imgModal.alt = jogo.name ? `Capa de ${jogo.name}` : "Capa do jogo";

    const containerEstrelas = document.getElementById("modal-stars");
    let estrelasHTML = '';
    const rating = jogo.rating || 0;

    for (let i = 1; i <= 5; i++) {
        estrelasHTML += `<span class="star-mini ${i <= rating ? '' : 'off'}">★</span>`;
    }

    containerEstrelas.innerHTML = estrelasHTML;

    document.getElementById("modal-titulo").innerText = jogo.name || "Jogo sem nome";
   document.getElementById("modal-tags").innerText = jogo.tagsLabel || (jogo.tags ? (Array.isArray(jogo.tags) ? jogo.tags.join(", ") : jogo.tags) : "Nenhuma tag");
   document.getElementById("modal-genero").innerText = jogo.genreLabel || (Array.isArray(jogo.genre) ? jogo.genre.join(", ") : jogo.genre);
    document.getElementById("modal-plataforma").innerText = jogo.platform || "Não informada";
    document.getElementById("modal-data-lancamento").innerText = jogo.releaseDate || "Não informada";
    document.getElementById("modal-descricao").innerText = jogo.description || "Sem descrição disponível.";
    
    m.showModal();
};