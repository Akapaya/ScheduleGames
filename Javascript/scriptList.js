// IMPORTS
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getDatabase, ref, push, set, onValue } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-database.js";

const firebaseConfig = {
  apiKey: "SUA_API_KEY",
  authDomain: "dadosakapaya.firebaseapp.com",
  databaseURL: "https://schedulegames-2771e-default-rtdb.firebaseio.com/",
  projectId: "dadosakapaya",
  storageBucket: "dadosakapaya.appspot.com",
  messagingSenderId: "SEU_ID",
  appId: "SEU_APP_ID"
};
// Inicializa Firebase
const app = initializeApp(firebaseConfig);
const database = getDatabase(app);

const submit = document.querySelector('button');

if(submit){
    submit.onclick = () => sendData();
}

function sendData(){

    const newGameRef = push(ref(database, "games"));

    set(newGameRef, {

        name: document.getElementById("nome").value,
        image: document.getElementById("img").value,
        releaseDate: document.querySelector('input[type="date"]').value,
        genre: document.getElementById("tipo").value,
        platform: document.getElementById("escolha").value,
        description: document.getElementById("Texto").value,
        rating: selectedRating,
        createdAt: Date.now()

    });

    alert("Game adicionado com sucesso!");
}

const jogosRef = ref(database, "games");

onValue(jogosRef, (snapshot) => {

    if(snapshot.exists()){

        const dados = snapshot.val();
        renderizarJogos(dados);

        // ESCUTADOR DE CLIQUES NO CONTAINER
        container.addEventListener("click", (e) =>{
            // Verifica se o que foi clicado é o botão de detalhes
            if(e.target.classList.contains("btn-detalhes")){
                const idDoJogo = e.target.getAttribute("data-id");
                const jogoSubmetido = dados[idDoJogo];

                // Chamamos a função da UI passando os dados do jogo
                preencherEAbrirModal(jogoSubmetido);
            }
        });

        const jogos = Object.keys(dados).map(id => ({
            id,
            ...dados[id]
        }));

    }

});
// 1. SELEÇÃO DOS ELEMENTOS DE FILTRO (Certifique-se que os IDs batem com o seu HTML)
const container = document.getElementById("lista-jogos");
const filtroGenero = document.getElementById("filtro-genero");
const filtroPlataforma = document.getElementById("filtro-plataforma");
const filtroHype = document.getElementById("filtro-hype");
const filtroLancado = document.getElementById("filtro-lancado");
const filtroDataInicio = document.getElementById("data-inicio");
const filtroDataFim = document.getElementById("data-fim");

// 2. FUNÇÃO QUE DESENHA OS CARDS FILTRADOS
function renderizarJogos(dados) {
    container.innerHTML = ""; // Limpa a tela antes de redesenhar

    Object.keys(dados).forEach(id => {
        const jogo = dados[id];

        const dataJogo = jogo.releaseDate; 
        const inicio = filtroDataInicio.value;
        const fim = filtroDataFim.value;

        // Regras de filtragem (Se o select estiver vazio, ele ignora o filtro)
        // Substitua a linha do atendeGenero por esta:
          const atendeGenero = filtroGenero.value === "" || 
         (Array.isArray(jogo.genre) ? jogo.genre.includes(filtroGenero.value) : jogo.genre === filtroGenero.value);
        const atendePlataforma = filtroPlataforma.value === "" || jogo.platform === filtroPlataforma.value;
        const atendeHype = filtroHype.value === "" || String(jogo.rating) === filtroHype.value;
        const atendeData = (!inicio || dataJogo >= inicio) && (!fim || dataJogo <= fim);

        // Lógica para verificar se já foi lançado
        const hoje = new Date().toISOString().split('T')[0];
        const jaLancado = jogo.releaseDate <= hoje;
        const filtroStatus = filtroLancado.value === "" || String(jaLancado) === filtroLancado.value;

        // Se o jogo passar por todos os filtros ativos, ele é criado na tela
        if (atendeGenero && atendePlataforma && atendeHype && filtroStatus && atendeData) {
            const gameCard = document.createElement("div");
            gameCard.classList.add("game-card");

    
    
    function renderEstrelas(rating) {
    let estrelas = '';
    for (let i = 1; i <= 5; i++) {
        estrelas += `<span class="star-mini ${i <= rating ? '' : 'off'}">★</span>`;
    }
    return estrelas;
}
    
// Dentro da função renderizarJogos, no template do innerHTML:

gameCard.innerHTML = `
    <div class="stars-overlay">
        ${renderEstrelas(jogo.rating)}
    </div>
    <img src="${jogo.image}" alt="${jogo.name}" style="width:100%; height:180px; object-fit: cover;">
    <div class="card-info" style="padding: 10px;">
        <h3 style="color: #ffe500; font-size: 16px;">${jogo.name}</h3>
        <p style="color: #ccc; font-size: 12px;">${jogo.platform}</p>
        <button class="btn-detalhes" data-id="${id}" style="margin-top: 10px;">Ver Detalhes</button>
    </div>
`;
            container.appendChild(gameCard);
        }
    });

    if (container.innerHTML === "") {
        container.innerHTML = "<p>Nenhum jogo corresponde aos filtros selecionados.</p>";
    }
}

// 3. ESCUTA O BANCO DE DADOS E OS CLIQUES DO USUÁRIO
onValue(jogosRef, (snapshot) => {
    if (snapshot.exists()) {
        const dados = snapshot.val();

        renderizarJogos(dados);

        // ADICIONE filtroDataInicio e filtroDataFim na lista abaixo:
        const todosOsFiltros = [
            filtroGenero, 
            filtroPlataforma, 
            filtroHype, 
            filtroLancado, 
            filtroDataInicio, 
            filtroDataFim
        ];

        todosOsFiltros.forEach(elemento => {
            if (elemento) {
                // 'oninput' é excelente para campos de data e selects
                elemento.oninput = () => renderizarJogos(dados);
                elemento.onchange = () => renderizarJogos(dados);
            }
        });

    } else {
        container.innerHTML = "<p>Nenhum jogo cadastrado no banco.</p>";
    }
});
