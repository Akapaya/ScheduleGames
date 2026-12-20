import { database } from "./firebaseConfig.js";
import { ref, push, set, update, remove, onValue } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-database.js";

export function addGame(gameData) {

    const newGameRef = push(ref(database, "games"));

    return set(newGameRef, {
        ...gameData,
        createdAt: Date.now()
    });
}

export function updateGame(id, gameData) {
    return update(ref(database, `games/${id}`), gameData);
}

export function deleteGame(id) {
    return remove(ref(database, `games/${id}`));
}

export function listenGames(callback, onError = () => {}) {

    const jogosRef = ref(database, "games");

    return onValue(jogosRef, (snapshot) => {
        const dados = snapshot.exists() ? snapshot.val() : {};
        const jogos = Object.keys(dados).map(id => ({
            id,
            ...dados[id]
        }));

        callback(jogos);
    }, error => {
        console.error("Erro ao carregar jogos do banco:", error);
        onError(error);
    });
}