// Cache em memória para não martelar a API wttr.in (que limita requisições)
const weatherCache = new Map();
const TTL_MS = 10 * 60 * 1000; // 10 minutos

export async function getWeatherAndRainRisk(city) {
    try {
        const key = city.trim().toLowerCase();
        const cached = weatherCache.get(key);
        if (cached && (Date.now() - cached.ts) < TTL_MS) {
            console.log(`Clima em cache para ${city} (TTL ${Math.round((TTL_MS - (Date.now() - cached.ts)) / 1000)}s)`);
            return cached.data;
        }

        // Usa a API wttr.in format=j1 que retorna JSON
        const response = await fetch(`https://wttr.in/${encodeURIComponent(city)}?format=j1`);
        if (!response.ok) {
            throw new Error(`Erro na API de clima: ${response.status}`);
        }

        const data = await response.json();

        // Pega a temperatura atual
        const currentTemp = data.current_condition[0].temp_C;

        // Pega a chance de chuva para hoje
        const todayWeather = data.weather[0];
        const chanceOfRain = todayWeather.hourly[0].chanceofrain;

        // Máxima e mínima previstas do dia
        const maxTemp = todayWeather.maxtempC;
        const minTemp = todayWeather.mintempC;

        const result = {
            cidade: city,
            temperaturaAtual: `${currentTemp}°C`,
            temperaturaMaximaHoje: `${maxTemp}°C`,
            temperaturaMinimaHoje: `${minTemp}°C`,
            chanceDeChuva: `${chanceOfRain}%`,
            resumo: `A temperatura em ${city} é de ${currentTemp}°C (máxima de ${maxTemp}°C e mínima de ${minTemp}°C hoje) com ${chanceOfRain}% de chance de chuva.`
        };

        weatherCache.set(key, { ts: Date.now(), data: result });
        return result;
    } catch (error) {
        console.error("Erro ao buscar clima:", error);
        return {
            cidade: city,
            temperaturaAtual: "Desconhecida",
            chanceDeChuva: "Desconhecida",
            resumo: "Não consegui obter a previsão do tempo no momento."
        };
    }
}
