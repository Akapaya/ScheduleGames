import { addGame } from "./databaseService.js";

const form = document.getElementById("form-container");
const tagList = document.getElementById("listaTags");
const tagInput = document.getElementById("inputTag");
const tagSuggestions = document.getElementById("tag-suggestions");
const submitButton = form?.querySelector('button[type="submit"]');
const tags = [];

function addTag(tag) {
    const value = tag.trim();
    if (!value) return false;

    const suggestion = Array.from(tagSuggestions.options)
        .find(option => option.value.toLowerCase() === value.toLowerCase());
    if (!suggestion) {
        tagInput.setCustomValidity("Escolha uma tag existente nas sugestões.");
        tagInput.reportValidity();
        return false;
    }

    tagInput.setCustomValidity("");
    const alreadyAdded = tags.some(existing => existing.toLowerCase() === suggestion.value.toLowerCase());
    if (!alreadyAdded) {
        tags.push(suggestion.value);
        renderTags();
    }
    tagInput.value = "";
    return true;
}

function renderTags() {
    tagList.replaceChildren();

    tags.forEach((tag, index) => {
        const item = document.createElement("li");
        const tagText = document.createElement("span");
        const removeButton = document.createElement("button");

        tagText.textContent = tag;
        removeButton.type = "button";
        removeButton.className = "btn-delete";
        removeButton.textContent = "x";
        removeButton.setAttribute("aria-label", `Remover tag ${tag}`);
        removeButton.addEventListener("click", () => {
            tags.splice(index, 1);
            renderTags();
        });

        item.className = "tag-item";
        item.append(tagText, removeButton);
        tagList.appendChild(item);
    });
}

tagInput?.addEventListener("keydown", event => {
    if (event.key !== "Enter") return;

    event.preventDefault();
    addTag(tagInput.value);
});

tagInput?.addEventListener("input", () => tagInput.setCustomValidity(""));

document.getElementById("adicionar-tag")?.addEventListener("click", () => {
    addTag(tagInput.value);
});

form?.addEventListener("submit", async event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    if (tagInput.value.trim() && !addTag(tagInput.value)) return;

    const genreSelect = document.getElementById("tipo");
    const game = {
        name: document.getElementById("nome").value.trim(),
        image: document.getElementById("img").value.trim(),
        releaseDate: document.getElementById("data-lancamento").value,
        genre: genreSelect.value,
        tags: [...tags],
        platform: document.getElementById("escolha").value,
        description: document.getElementById("Texto").value.trim(),
        rating: window.getRatingGlobal?.() ?? 0
    };

    if (submitButton) {
        submitButton.disabled = true;
        submitButton.textContent = "SAVING...";
    }

    try {
        await addGame(game);
        window.alert("Game adicionado com sucesso!");
        form.reset();
        tags.length = 0;
        renderTags();
        window.resetGameFormUI?.();
    } catch (error) {
        console.error("Erro ao salvar no Firebase:", error);
        window.alert("Não foi possível salvar. Verifique a conexão com o banco de dados e tente novamente.");
    } finally {
        if (submitButton) {
            submitButton.disabled = false;
            submitButton.textContent = "ADD GAME";
        }
    }
});