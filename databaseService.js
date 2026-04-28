import { database } from "./firebaseConfig.js";
import { ref, push, set, onValue } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-database.js";

export function addGame(gameData) {

    const newGameRef = push(ref(database, "games"));

    return set(newGameRef, {
        ...gameData,
        createdAt: Date.now()
    });
}

export function listenGames(callback) {

    const jogosRef = ref(database, "games");

    onValue(jogosRef, (snapshot) => {

        if(snapshot.exists()){

            const dados = snapshot.val();

            const jogos = Object.keys(dados).map(id => ({
                id,
                ...dados[id]
            }));

            callback(jogos);
        }

    });
}