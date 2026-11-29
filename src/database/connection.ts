// Carrega automaticamente as variáveis definidas no arquivo .env.
// Isso permite manter dados sensíveis e configurações fora do código.
import 'dotenv/config';

// Importa a classe Pool da biblioteca pg, usada para criar e gerenciar
// várias conexões com o banco de dados PostgreSQL.
import { Pool } from 'pg';

// Exporta o objeto pool para que ele possa ser importado e usado por outros
// arquivos da aplicação para executar consultas no banco de dados.
export const pool = new Pool(
    {
        // Endereço do servidor PostgreSQL, obtido da variável de ambiente DB_HOST.
        host: process.env.DB_HOST,

        // Porta usada para a conexão, obtida da variável de ambiente DB_PORT.
        // Number converte o valor textual da variável em número, como o pg espera.
        port: Number(process.env.DB_PORT),

        // Nome do usuário usado para acessar o banco, obtido de DB_USER.
        user: process.env.DB_USER,

        // Senha do usuário do banco, obtida da variável de ambiente DB_PASSWORD.
        password: process.env.DB_PASSWORD,

        // Nome do banco de dados que será utilizado, obtido de DB_NAME.
        database: process.env.DB_NAME,
    }
);