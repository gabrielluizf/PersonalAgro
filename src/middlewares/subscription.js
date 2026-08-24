import { supabase } from '../config/supabase.js';

const FREE_MONTHLY_QUOTA = 20;
const CYCLE_DAYS = 30;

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
        return { allowed: true, planType: 'low_ticket', selectedCrop: 'indefinido', userVariety: 'indefinido', degraded: false, remaining: FREE_MONTHLY_QUOTA };
      }

      return { allowed: false, reply: "🌾 Opa! Tivemos um problema no sistema. Tente novamente mais tarde." };
    }

    // Se não existir, insere com o ciclo mensal começando agora
    if (!profile) {
      const { data: newProfile, error: insertError } = await supabase
        .from('profiles')
        .insert([{
          whatsapp_number: whatsappNumber,
          quota_reset_at: new Date(Date.now() + CYCLE_DAYS * 24 * 60 * 60 * 1000).toISOString()
        }])
        .select()
        .single();

      if (insertError) {
        console.error('Erro ao criar perfil:', insertError);
        return { allowed: false, reply: "🌾 Opa! Tivemos um problema ao criar seu perfil. Tente novamente mais tarde." };
      }
      profile = newProfile;
      // Lead novo: dispara a sequência de boas-vindas no whatsapp.js
      var isNewLead = true;
    }

    // B) Renovação do ciclo mensal: passou a data, zera a cota e abre novo ciclo
    if (profile.quota_reset_at && new Date(profile.quota_reset_at) <= new Date()) {
      const nextReset = new Date(Date.now() + CYCLE_DAYS * 24 * 60 * 60 * 1000).toISOString();
      const { error: resetError } = await supabase
        .from('profiles')
        .update({ messages_used: 0, quota_reset_at: nextReset })
        .eq('whatsapp_number', whatsappNumber);

      if (!resetError) {
        console.log(`🔄 Ciclo mensal renovado para ${whatsappNumber} (próxima renovação: ${nextReset})`);
        profile.messages_used = 0;
        profile.quota_reset_at = nextReset;
      } else {
        console.error('Erro ao renovar ciclo:', resetError);
      }
    }

    const baseInfo = {
      selectedCrop: profile.selected_crop || 'indefinido',
      userVariety: profile.crop_variety || 'indefinido',
      city: profile.city || null,
      notes: profile.notes || null,
      isNew: isNewLead === true
    };

    // C) VIP pago: tudo liberado, sem limite
    if (profile.plan_type === 'premium') {
      await supabase
        .from('profiles')
        .update({ messages_used: (profile.messages_used || 0) + 1 })
        .eq('whatsapp_number', whatsappNumber);

      return { allowed: true, planType: 'premium', degraded: false, remaining: Infinity, ...baseInfo };
    }

    // D) Plano gratuito: 20 mensagens/mês com TODA a experiência VIP
    const used = profile.messages_used || 0;
    if (used < FREE_MONTHLY_QUOTA) {
      await supabase
        .from('profiles')
        .update({ messages_used: used + 1 })
        .eq('whatsapp_number', whatsappNumber);

      return {
        allowed: true,
        planType: profile.plan_type || 'low_ticket',
        degraded: false,
        remaining: FREE_MONTHLY_QUOTA - used - 1,
        ...baseInfo
      };
    }

    // E) Cota estourou: MODO SIMPLES — o bot continua respondendo, mas sem os
    //    recursos premium (foto, áudio, clima, links de compra) e vendendo o VIP.
    //    Teto anti-abuso: no máximo +30 respostas simples por ciclo.
    const LIMITE_DEGRADADO = FREE_MONTHLY_QUOTA + 30;
    if (used < LIMITE_DEGRADADO) {
      await supabase
        .from('profiles')
        .update({ messages_used: used + 1 })
        .eq('whatsapp_number', whatsappNumber);

      return {
        allowed: true,
        planType: profile.plan_type || 'low_ticket',
        degraded: true,
        remaining: 0,
        ...baseInfo
      };
    }

    // F) Passou do teto do modo simples: bloqueia até o ciclo renovar
    return {
      allowed: false,
      reply: "🌾 Opa! Você usou bastante o Zé Agro este mês, sô 😅 O modo econômico também tem limite. O ciclo renova sozinho em breve — ou vire VIP agora e não passa por isso: R$ 84,99/mês com TUDO ilimitado. Mande MENU pra relembrar o que tem."
    };
  } catch (err) {
    console.error('Erro no middleware subscription:', err);
    return { allowed: false, reply: "🌾 Opa! Nosso sistema está passando por instabilidades. Retorne em breve." };
  }
}
