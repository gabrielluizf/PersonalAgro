import { supabase } from '../config/supabase.js';

export async function salvarCultura(whatsappNumber, cultura) {
    try {
        const { error } = await supabase
            .from('profiles')
            .update({ selected_crop: cultura })
            .eq('whatsapp_number', whatsappNumber);
        
        if (error) {
            console.error("Erro ao salvar cultura no banco:", error);
            return false;
        }
        return true;
    } catch (err) {
        console.error("Exceção ao salvar cultura:", err);
        return false;
    }
}
