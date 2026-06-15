export async function getWeatherAndRainRisk(city) {
    try {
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
        
        return {
            cidade: city,
            temperaturaAtual: `${currentTemp}°C`,
            chanceDeChuva: `${chanceOfRain}%`,
            resumo: `A temperatura em ${city} é de ${currentTemp}°C com ${chanceOfRain}% de chance de chuva hoje.`
        };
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
