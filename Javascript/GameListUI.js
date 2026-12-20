import { deleteGame, listenGames, updateGame } from "./databaseService.js";

const container = document.getElementById("lista-jogos");
const filtersDialog = document.getElementById("filters-dialog");
const gamesById = new Map();
const genreNames = new Map();
const tagNames = new Map();

const filterControls = {
    genre: document.getElementById("filtro-genero"),
    tags: document.getElementById("filtro-tags"),
    platform: document.getElementById("filtro-plataforma"),
    rating: document.getElementById("filtro-hype"),
    released: document.getElementById("filtro-lancado"),
    startDate: document.getElementById("data-inicio"),
    endDate: document.getElementById("data-fim")
};
let hasLoadedGames = false;

const loadingState = document.createElement("p");
loadingState.className = "list-empty-state";
loadingState.textContent = "Carregando jogos...";
container.appendChild(loadingState);

const connectionTimeout = window.setTimeout(() => {
    if (!hasLoadedGames) showConnectionError();
}, 10000);

function showConnectionError() {
    container.replaceChildren();
    const errorState = document.createElement("p");
    errorState.className = "list-empty-state";
    errorState.textContent = "Não foi possível carregar os jogos. Verifique a conexão com o banco de dados.";
    container.appendChild(errorState);
}

function selectedValues(control) {
    return control ? Array.from(control.selectedOptions, option => option.value) : [];
}

function valuesMatch(gameValue, selected, control) {
    if (!selected.length) return true;

    const rawValues = Array.isArray(gameValue)
        ? gameValue
        : typeof gameValue === "string"
            ? gameValue.split(",")
            : [gameValue];
    const gameValues = rawValues
        .filter(value => value !== undefined && value !== null)
        .map(value => String(value).trim().toLowerCase())
        .filter(Boolean);

    return selected.some(value => {
        const option = control && Array.from(control.options).find(item => item.value === value);
        return gameValues.includes(String(value).toLowerCase()) ||
            (option && gameValues.includes(option.textContent.trim().toLowerCase()));
    });
}

function displayTaxonomy(values, names) {
    const rawValues = Array.isArray(values)
        ? values
        : typeof values === "string"
            ? values.split(",")
            : values === undefined || values === null
                ? []
                : [values];

    return rawValues
        .map(value => {
            const key = String(value).trim();
            return names.get(key) || names.get(key.toLowerCase()) || key;
        })
        .filter(Boolean)
        .join(", ");
}

function renderStars(rating) {
    const stars = document.createElement("div");
    stars.className = "stars-overlay";

    for (let index = 1; index <= 5; index += 1) {
        const star = document.createElement("span");
        star.className = `star-mini${index <= Number(rating) ? "" : " off"}`;
        star.textContent = "★";
        stars.appendChild(star);
    }

    return stars;
}

function createGameCard(game) {
    const card = document.createElement("article");
    card.className = "game-card display-game-container";

    const banner = document.createElement("div");
    banner.className = "display-game-container-banner";

    const image = document.createElement("img");
    image.className = "display-game-container-banner-img";
    image.src = game.image || "";
    image.alt = game.name ? `Capa de ${game.name}` : "Capa do jogo";
    image.loading = "lazy";
    banner.append(image, renderStars(game.rating));

    const info = document.createElement("div");
    info.className = "card-info";

    const title = document.createElement("h3");
    title.textContent = game.name || "Jogo sem nome";

    const metadata = document.createElement("p");
    const genres = displayTaxonomy(game.genre, genreNames);
    metadata.textContent = [genres, game.platform].filter(Boolean).join(" · ");

    const details = document.createElement("button");
    details.className = "btn-detalhes";
    details.type = "button";
    details.dataset.id = game.id;
    details.textContent = "Ver detalhes";

    info.append(title, metadata, details);
    card.append(banner, info);
    return card;
}

function matchesFilters(game) {
    const genresMatch = valuesMatch(game.genre, selectedValues(filterControls.genre), filterControls.genre);
    const tagsMatch = valuesMatch(game.tags, selectedValues(filterControls.tags), filterControls.tags);
    const platformMatch = valuesMatch(game.platform, selectedValues(filterControls.platform), filterControls.platform);
    const ratingMatch = valuesMatch(game.rating, selectedValues(filterControls.rating), filterControls.rating);

    const releaseDate = game.releaseDate || "";
    const today = new Date();
    const todayString = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
    const released = Boolean(releaseDate && releaseDate <= todayString);
    const releaseStatus = selectedValues(filterControls.released);
    const statusMatch = !releaseStatus.length || releaseStatus.includes(String(released));
    const startDate = filterControls.startDate.value;
    const endDate = filterControls.endDate.value;
    const dateMatch = (!startDate || releaseDate >= startDate) && (!endDate || releaseDate <= endDate);

    return genresMatch && tagsMatch && platformMatch && ratingMatch && statusMatch && dateMatch;
}

function renderGames(games) {
    container.replaceChildren();
    const visibleGames = games.filter(matchesFilters);

    if (!visibleGames.length) {
        const emptyState = document.createElement("p");
        emptyState.className = "list-empty-state";
        emptyState.textContent = games.length
            ? "Nenhum jogo corresponde aos filtros selecionados."
            : "Nenhum jogo cadastrado no banco.";
        container.appendChild(emptyState);
        return;
    }

    visibleGames.forEach(game => container.appendChild(createGameCard(game)));
}

Promise.all([
    fetch("json/Genres.json").then(response => {
        if (!response.ok) throw new Error(`Falha ao carregar gêneros: ${response.status}`);
        return response.json();
    }),
    fetch("json/Tags.json").then(response => {
        if (!response.ok) throw new Error(`Falha ao carregar tags: ${response.status}`);
        return response.json();
    })
]).then(([genres, tags]) => {
    (genres.Genres || []).forEach(item => {
        genreNames.set(String(item.id), item.name);
        genreNames.set(item.name.toLowerCase(), item.name);
    });
    (tags.Tags || []).forEach(item => {
        tagNames.set(String(item.id), item.name);
        tagNames.set(item.name.toLowerCase(), item.name);
    });
    renderGames(Array.from(gamesById.values()));
}).catch(error => {
    console.error("Não foi possível carregar os nomes de gêneros e tags:", error);
});

document.getElementById("abrir-filtros")?.addEventListener("click", () => {
    filtersDialog?.showModal();
});

document.getElementById("fechar-filtros")?.addEventListener("click", () => {
    filtersDialog?.close();
});

Object.values(filterControls).forEach(control => {
    control?.addEventListener("change", () => renderGames(Array.from(gamesById.values())));
    control?.addEventListener("input", () => renderGames(Array.from(gamesById.values())));
});

container?.addEventListener("click", event => {
    const button = event.target.closest(".btn-detalhes");
    if (!button) return;

    const game = gamesById.get(button.dataset.id);
    if (game) {
        window.preencherEAbrirModal?.({
            ...game,
            genreLabel: displayTaxonomy(game.genre, genreNames),
            tagsLabel: displayTaxonomy(game.tags, tagNames)
        });
    }
});

const editForm = document.getElementById("form-editar-jogo");
const saveButton = document.getElementById("salvar-edicao");
const deleteButton = document.getElementById("excluir-jogo");

editForm?.addEventListener("submit", async event => {
    event.preventDefault();
    if (!editForm.reportValidity()) return;

    const selectedGameId = editForm.dataset.gameId;
    if (!selectedGameId) return;

    const gameData = {
        name: document.getElementById("editar-nome").value.trim(),
        image: document.getElementById("editar-imagem").value.trim(),
        releaseDate: document.getElementById("editar-data-lancamento").value,
        genre: document.getElementById("editar-genero").value,
        tags: document.getElementById("editar-tags").value
            .split(",")
            .map(tag => tag.trim())
            .filter(Boolean),
        platform: document.getElementById("editar-plataforma").value,
        rating: Number(document.getElementById("editar-hype").value),
        description: document.getElementById("editar-descricao").value.trim()
    };

    saveButton.disabled = true;
    try {
        await updateGame(selectedGameId, gameData);
        document.getElementById("modal").close();
        window.alert("Jogo atualizado com sucesso!");
    } catch (error) {
        console.error("Erro ao atualizar jogo no Firebase:", error);
        window.alert("Não foi possível atualizar o jogo. Verifique a conexão com o banco de dados e tente novamente.");
    } finally {
        saveButton.disabled = false;
    }
});

deleteButton?.addEventListener("click", async () => {
    const game = gamesById.get(deleteButton.dataset.gameId);
    if (!game || !window.confirm(`Deseja excluir "${game.name}"? Esta ação não pode ser desfeita.`)) return;

    deleteButton.disabled = true;
    try {
        await deleteGame(game.id);
        document.getElementById("modal").close();
        window.alert("Jogo excluído com sucesso!");
    } catch (error) {
        console.error("Erro ao excluir jogo no Firebase:", error);
        window.alert("Não foi possível excluir o jogo. Verifique a conexão com o banco de dados e tente novamente.");
    } finally {
        deleteButton.disabled = false;
    }
});

listenGames(games => {
    hasLoadedGames = true;
    window.clearTimeout(connectionTimeout);
    gamesById.clear();
    games.forEach(game => gamesById.set(game.id, game));
    renderGames(games);
}, () => {
    hasLoadedGames = true;
    window.clearTimeout(connectionTimeout);
    showConnectionError();
});