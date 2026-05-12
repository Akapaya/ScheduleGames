fetch('../json/Genres.json')
.then(res => res.json())
.then(data => {
    const select = document.getElementById('filtro-genero');

    data.Genres.forEach(element => {
        const option = document.createElement('option');
        option.value = element.id;
        option.textContent = element.name;
        select.appendChild(option);
    });
})

fetch('../json/Tags.json')
.then(res => res.json())
.then(data => {
    const select = document.getElementById('filtro-tags');

    data.Tags.forEach(element => {
        const option = document.createElement('option');
        option.value = element.id;
        option.textContent = element.name;
        select.appendChild(option);
    });
})