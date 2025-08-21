// backend/index.js

const express = require('express');
const axios = require('axios');
const cors = require('cors');

const app = express();
const PORT = 3000;

// Habilitar CORS para que el frontend pueda acceder al backend
app.use(cors());
app.use(express.json());

// Ruta de prueba
app.get('/', (req, res) => {
    res.send('Servidor backend funcionando');
});

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});

// Ruta para obtener datos de un jugador por SteamID
app.get('/player/:steamid', async (req, res) => {
    const steamid = req.params.steamid;

    try {
        const response = await axios.get(`https://api.opendota.com/api/players/${steamid}`);
        res.json(response.data);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener datos del jugador' });
    }
});

// Ruta para obtener historial de partidas de un jugador
app.get('/player/:steamid/matches', async (req, res) => {
    const steamid = req.params.steamid;

    try {
        const response = await axios.get(`https://api.opendota.com/api/players/${steamid}/recentMatches`);
        res.json(response.data);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener historial de partidas' });
    }
});

// Ruta para obtener estadísticas de héroes de un jugador
app.get('/player/:steamid/heroes', async (req, res) => {
    const steamid = req.params.steamid;

    try {
        const response = await axios.get(`https://api.opendota.com/api/players/${steamid}/heroes`);
        res.json(response.data);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener estadísticas de héroes' });
    }
});

// Ruta para obtener la lista de héroes
app.get('/heroes', async (req, res) => {
    try {
        const response = await axios.get('https://api.opendota.com/api/heroes');
        res.json(response.data);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener la lista de héroes' });
    }
});
