import fs from 'fs';
import pkg from 'pg';
import dotenv from 'dotenv';

dotenv.config();
const { Client } = pkg;

async function run() {
    let connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
        console.error("DATABASE_URL não configurada no .env");
        process.exit(1);
    }
    
    console.log("Conectando ao banco...");
    let client = new Client({ connectionString });

    try {
        await client.connect();
        console.log("Conectado com sucesso!");
    } catch (e) {
        console.log("Falha na primeira tentativa (verificando se o usuário deixou colchetes sem querer na senha)...");
        if (connectionString.includes(':[') && connectionString.includes(']@')) {
            // Tenta remover os colchetes que o usuário pode ter esquecido de apagar do [YOUR-PASSWORD]
            connectionString = connectionString.replace(':[', ':').replace(']@', '@');
            client = new Client({ connectionString });
            try {
                await client.connect();
                console.log("Conectado com sucesso após remover colchetes da senha!");
                
                // Salvar de volta no .env corrigido para evitar problemas no futuro
                const envContent = fs.readFileSync('.env', 'utf8');
                fs.writeFileSync('.env', envContent.replace(process.env.DATABASE_URL, connectionString));
            } catch (err) {
                console.error("Falha ao conectar mesmo sem colchetes:", err);
                process.exit(1);
            }
        } else {
            console.error("Falha ao conectar:", e);
            process.exit(1);
        }
    }

    try {
        const sql = fs.readFileSync('./scratch/create_profiles_table.sql', 'utf8');
        console.log("Executando script de criação de tabelas...");
        await client.query(sql);
        console.log("Tabela criada com sucesso!");
        
        console.log("Recarregando cache do schema (PostgREST)...");
        await client.query("NOTIFY pgrst, 'reload schema';");
        console.log("Cache recarregado com sucesso!");
    } catch (e) {
        console.error("Erro ao executar SQL:", e);
    } finally {
        await client.end();
    }
}

run();
