const express = require('express');
const axios = require('axios');
const app = express();

app.use(express.json());

// Health check (GET /mcp)
app.get('/mcp', (req, res) => {
  res.send('MCP Server is running');
});

// Weather endpoint (POST /mcp/weather)
app.post('/mcp/weather', async (req, res) => {
  try {
    const location = req.body.location || 'London';

    // Geocode location to get latitude/longitude
    const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(location)}&count=1&language=en&format=json`;
    const geoResponse = await axios.get(geoUrl);

    if (!geoResponse.data.results || geoResponse.data.results.length === 0) {
      return res.status(404).json({ error: 'Location not found' });
    }
    const { latitude, longitude } = geoResponse.data.results[0];

    // Fetch weather data
    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`;
    const weatherResponse = await axios.get(weatherUrl);

    const weather = weatherResponse.data.current_weather;

    res.json({
      location,
      temperature: weather.temperature,
      condition: weather.weathercode // Optional: you can add a code-to-description mapping here
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Listen on the correct port (Azure uses process.env.PORT)
const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});
