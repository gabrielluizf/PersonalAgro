-- Fase 9: persona proativa
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS city text;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS proactive_optin boolean DEFAULT false;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS notes text;
