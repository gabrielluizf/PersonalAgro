import { supabase } from '../config/supabase.js';

export async function checkMessageLimit(whatsappNumber) {
  try {
    // A) Buscar o usuário na tabela profiles
    let { data: profile, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('whatsapp_number', whatsappNumber)
      .maybeSingle();

    if (error) {
      console.error('Erro ao buscar perfil:', error.message);
      
      // Fallback de testes: Se a tabela não existir, libera acesso como low_ticket (nunca Premium)
      if (error.code === 'PGRST205') {
        console.log("⚠️ AVISO CRÍTICO: Tabela 'profiles' não encontrada no Supabase. MODO DE TESTE ATIVADO (plano low_ticket, limite padrão).");
        return { allowed: true, planType: 'low_ticket', selectedCrop: 'indefinido', userVariety: 'indefinido' };
      }
      
      return { allowed: false, reply: "🌾 Opa! Tivemos um problema no sistema. Tente novamente mais tarde." };
    }

    // Se não existir, insere com o default (low_ticket)
    if (!profile) {
      const { data: newProfile, error: insertError } = await supabase
        .from('profiles')
        .insert([{ whatsapp_number: whatsappNumber }])
        .select()
        .single();
      
      if (insertError) {
        console.error('Erro ao criar perfil:', insertError);
        return { allowed: false, reply: "🌾 Opa! Tivemos um problema ao criar seu perfil. Tente novamente mais tarde." };
      }
      profile = newProfile;
    }

    // C) Se for premium, permite e não checa o limite numérico (mas vamos incrementar para estatísticas)
    if (profile.plan_type === 'premium') {
      await supabase
        .from('profiles')
        .update({ messages_used: profile.messages_used + 1 })
        .eq('whatsapp_number', whatsappNumber);
        
      return { allowed: true, planType: profile.plan_type, selectedCrop: profile.selected_crop || 'indefinido', userVariety: profile.crop_variety || 'indefinido' };
    }

    // B) Se for low_ticket, checa o limite numérico
    if (profile.plan_type === 'low_ticket') {
      if (profile.messages_used >= profile.message_limit) {
        return { 
          allowed: false, 
          reply: "🌾 Opa! Suas 20 consultas gratuitas chegaram ao fim. Para continuar recebendo análises especializadas sobre sua lavoura, áudios e imagens ilimitadas, além de clima em tempo real, assine o plano Premium por apenas R$ 84,99 e garanta a produtividade da sua safra! 🚜 Mande 'ASSINAR' para mais detalhes." 
        };
      }
      
      // D) Se não estourou o limite, incrementa o uso
      await supabase
        .from('profiles')
        .update({ messages_used: profile.messages_used + 1 })
        .eq('whatsapp_number', whatsappNumber);

      return { allowed: true, planType: profile.plan_type, selectedCrop: profile.selected_crop || 'indefinido', userVariety: profile.crop_variety || 'indefinido' };
    }

    return { allowed: true, planType: profile?.plan_type || 'low_ticket', selectedCrop: profile?.selected_crop || 'indefinido', userVariety: profile?.crop_variety || 'indefinido' };

  } catch (err) {
    console.error('Erro no middleware subscription:', err);
    return { allowed: false, reply: "🌾 Opa! Nosso sistema está passando por instabilidades. Retorne em breve." };
  }
}
