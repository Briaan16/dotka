let heroesList = [];

// Cargar lista de héroes al iniciar la app
async function loadHeroes() {
    const response = await fetch('http://localhost:3000/heroes');
    heroesList = await response.json();
}

// Llamar a la función al inicio
loadHeroes();


const btnFetch = document.getElementById('btnFetch');
const steamidInput = document.getElementById('steamid');
const playerDataPre = document.getElementById('playerData');
const matchesChartCtx = document.getElementById('matchesChart').getContext('2d');
const heroesChartCtx = document.getElementById('heroesChart').getContext('2d');
let heroesChart; // gráfico de héroes


let chart; // Para guardar la instancia de Chart.js

btnFetch.addEventListener('click', async () => {
    const steamid = steamidInput.value.trim();
    if (!steamid) return alert("Ingresa un SteamID");

    try {
        // Obtener datos del jugador
        const playerResponse = await fetch(`http://localhost:3000/player/${steamid}`);
        const playerData = await playerResponse.json();
        playerDataPre.textContent = JSON.stringify(playerData, null, 2);

        // Obtener últimas partidas
        const matchesResponse = await fetch(`http://localhost:3000/player/${steamid}/matches`);
        const matchesData = await matchesResponse.json();

        if (!playerData.profile) {
            alert("No se encontró el jugador. Revisa el SteamID.");
            return;
        }


        // Preparar datos para gráfico
        const matchNames = matchesData.map((m, i) => `Partida ${i + 1}`);
        const matchKills = matchesData.map(m => m.kills);

        if (chart) chart.destroy(); // destruir gráfico anterior

        chart = new Chart(matchesChartCtx, {
            type: 'bar',
            data: {
                labels: matchNames,
                datasets: [{
                    label: 'Kills por partida',
                    data: matchKills,
                    backgroundColor: 'rgba(255,69,0,0.7)'
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        display: true
                    }
                }
            }
        });

    } catch (error) {
        console.error(error);
        alert("Error al obtener datos");
    }

    // Obtener estadísticas de héroes
    const heroesResponse = await fetch(`http://localhost:3000/player/${steamid}/heroes`);
    const heroesData = await heroesResponse.json();

    // Tomar los 5 héroes más jugados
    const topHeroes = heroesData.slice(0, 5);

    if (!playerData.profile) {
        alert("No se encontró el jugador. Revisa el SteamID.");
        return;
    }


    if (!heroesData || heroesData.length === 0) {
        alert("Este jugador no tiene partidas registradas.");
        return;
    }


    // Preparar datos para gráfico
    const heroLabels = topHeroes.map(h => {
        const hero = heroesList.find(hero => hero.id === h.hero_id);
        return hero ? hero.localized_name : `Hero ID: ${h.hero_id}`;
    });

    const heroWinrate = topHeroes.map(h => ((h.win / h.games) * 100).toFixed(1));

    if (heroesChart) heroesChart.destroy(); // destruir gráfico anterior

    heroesChart = new Chart(heroesChartCtx, {
        type: 'pie',
        data: {
            labels: heroLabels,
            datasets: [{
                label: 'Winrate %',
                data: heroWinrate,
                backgroundColor: [
                    'rgba(255,99,132,0.7)',
                    'rgba(54,162,235,0.7)',
                    'rgba(255,206,86,0.7)',
                    'rgba(75,192,192,0.7)',
                    'rgba(153,102,255,0.7)'
                ]
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'bottom'
                }
            }
        }
    });

    // Mostrar lista de héroes con íconos
    const heroesDiv = document.getElementById('heroesList');
    heroesDiv.innerHTML = "";

    topHeroes.forEach(h => {
        const hero = heroesList.find(hero => hero.id === h.hero_id);
        if (hero) {
            // Construir URL del ícono oficial de Dota 2
            const heroImg = `https://cdn.cloudflare.steamstatic.com/apps/dota2/images/dota_react/heroes/${hero.name.replace('npc_dota_hero_', '')}.png`;

            heroesDiv.innerHTML += `
            <div style="display:flex; align-items:center; margin:8px 0; background:#2b2b2b; padding:5px; border-radius:8px;">
                <img src="${heroImg}" width="50" style="margin-right:10px; border-radius:5px;">
                <span style="font-size:14px;">${hero.localized_name} — Winrate: ${((h.win / h.games) * 100).toFixed(1)}% (${h.games} partidas)</span>
            </div>
        `;
        }
    });

});
