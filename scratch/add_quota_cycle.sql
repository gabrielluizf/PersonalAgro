-- Adiciona ciclo mensal de cota gratuita (20 msgs/mês com experiência VIP)
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS quota_reset_at timestamptz;

-- Perfis existentes ganham ciclo de 30 dias a partir de agora
UPDATE profiles SET quota_reset_at = now() + interval '30 days' WHERE quota_reset_at IS NULL;

-- Novos perfis já nascem com o ciclo preenchido
ALTER TABLE profiles ALTER COLUMN quota_reset_at SET DEFAULT now() + interval '30 days';
