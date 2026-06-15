import { supabase } from '../config/supabase.js';

export async function salvarCulturaEVariedade(whatsappNumber, cultura, variedade) {
    try {
        const updateData = { selected_crop: cultura };
        if (variedade) {
            updateData.crop_variety = variedade;
        }

        const { error } = await supabase
            .from('profiles')
            .update(updateData)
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
