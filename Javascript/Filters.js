async function populateFilter(selectId, dataPath, collectionName) {
    const select = document.getElementById(selectId);
    if (!select) return;

    try {
        const response = await fetch(dataPath);
        if (!response.ok) throw new Error(`Falha ao carregar ${dataPath}`);

        const data = await response.json();
        (data[collectionName] || []).forEach(item => {
            const option = document.createElement("option");
            option.value = String(item.id);
            option.textContent = item.name;
            select.appendChild(option);
        });

        select.loadOptions?.();
    } catch (error) {
        console.error(`Não foi possível carregar as opções de ${selectId}:`, error);
    }
}

async function populateTagSuggestions() {
    const suggestions = document.getElementById("tag-suggestions");
    if (!suggestions) return;

    try {
        const response = await fetch("json/Tags.json");
        if (!response.ok) throw new Error(`Falha ao carregar json/Tags.json: ${response.status}`);

        const data = await response.json();
        (data.Tags || []).forEach(tag => {
            const option = document.createElement("option");
            option.value = tag.name;
            suggestions.appendChild(option);
        });
    } catch (error) {
        console.error("Não foi possível carregar as sugestões de tags:", error);
    }
}

populateFilter("tipo", "json/Genres.json", "Genres");
populateFilter("filtro-genero", "json/Genres.json", "Genres");
populateFilter("filtro-tags", "json/Tags.json", "Tags");
populateFilter("editar-tag-opcao", "json/Tags.json", "Tags");
populateTagSuggestions();