// Importa o pool de conexões configurado em outro arquivo.
// O pool permite reutilizar conexões com o banco PostgreSQL.
import { pool } from './database/connection';

// Define uma função assíncrona para testar a conexão com o banco.
async function testConnection() {
    // O bloco try contém as operações que podem gerar erros.
    try {
        // Executa no PostgreSQL uma consulta que retorna a data e hora do servidor.
        // O tipo genérico informa que a propriedade server_time será uma Date.
        const result = await pool.query<{ server_time: Date }> (
            'SELECT NOW() AS server_time'
        );

        // Informa que a consulta foi realizada com sucesso.
        console.log('Conexão com PostgreSQL com sucesso!');

        // Exibe o horário retornado pela primeira linha da consulta.
        // O ? evita um erro caso nenhuma linha seja encontrada.
        console.log('Horário:', result.rows[0]?.server_time.toLocaleString('pt-BR'));
    } catch (error) {
        // Este bloco é executado caso ocorra algum erro na consulta ou conexão.
        console.error('Erro ao conectar ao PostgreSQL:', error);
    } finally {
        // Este bloco sempre é executado, mesmo quando ocorre um erro.
        // Fecha todas as conexões abertas pelo pool ao finalizar o teste.
        await pool.end();
    }
}

// Chama a função para iniciar o teste de conexão ao executar o arquivo.
testConnection();