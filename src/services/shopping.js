export async function searchMercadoLivre(query) {
    try {
        const response = await fetch(`https://api.mercadolibre.com/sites/MLB/search?q=${encodeURIComponent(query)}&limit=3`);
        const data = await response.json();
        
        if (!data.results || data.results.length === 0) {
            return [];
        }

        return data.results.map(item => ({
            titulo: item.title,
            preco: item.price,
            link_exato: item.permalink
        }));
    } catch (error) {
        console.error("Erro ao buscar no Mercado Livre:", error);
        return [];
    }
}
