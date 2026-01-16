
const express = require('express');
const path = require('path');
const app = express();
const port = process.env.PORT || 3000;

// Tarjoillaan ympäristömuuttujat frontendille pienenä scriptinä
app.get('/env.js', (req, res) => {
  res.setHeader('Content-Type', 'application/javascript');
  res.send(`window.process = { env: { API_KEY: '${process.env.API_KEY || ""}' } };`);
});

// Tarjoillaan staattiset tiedostot
app.use(express.static(path.join(__dirname, '.')));

// Kaikki muut pyynnöt ohjataan index.html:ään (SPA-tuki)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(port, () => {
  console.log(`Palvelin käynnissä portissa ${port}`);
});
