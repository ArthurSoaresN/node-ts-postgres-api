// Importa a função readFile para ler arquivos de forma assíncrona.
// 'node:fs/promises' é um módulo nativo do Node.js voltado a operações assíncronas.
import { readFile } from 'node:fs/promises';

// Importa join para unir partes de um caminho de forma compatível com o sistema operacional.
import { join } from 'node:path';

// Importa pool, que representa o conjunto de conexões configurado com o PostgreSQL.
// A sintaxe './connection' indica que o arquivo connection está na mesma pasta.
import { pool } from './connection';

// async permite que a função aguarde operações assíncronas usando await.
// Promise<void> indica que a função termina depois de executar, sem retornar um valor.
async function initDatabase(): Promise<void> {
    // try reúne o código principal que pode gerar um erro durante a inicialização.
    try {
        // import.meta.dirname contém o diretório do arquivo atual.
        // join() combina esse diretório com 'schema.sql', formando o caminho completo do arquivo.
        const schemaPath = join(import.meta.dirname, 'schema.sql');

        // await pausa a função até readFile terminar de ler o arquivo.
        // 'utf-8' informa que o conteúdo deve ser convertido em texto legível.
        // const cria uma variável cujo valor não será substituído posteriormente.
        const sql = await readFile(schemaPath, 'utf-8');

        // pool.query() envia todo o conteúdo SQL do arquivo para o banco de dados.
        // await espera a execução terminar antes de continuar para a próxima instrução.
        await pool.query(sql);

        // console.log() escreve uma mensagem de sucesso no terminal.
        console.log('Tabelas criadas/verificadas com sucesso');

    // catch(error) é executado somente se ocorrer um erro dentro do bloco try.
    // error contém os detalhes que ajudam a identificar o problema.
    } catch(error) {
        // console.error() registra a mensagem de erro no terminal.
        console.error('Erro ao iniciar o banco de dados:', error);

        // exitCode = 1 sinaliza ao processo que a execução terminou com uma falha.
        process.exitCode = 1;

    // finally é executado depois do try ou do catch, independentemente do resultado.
    } finally {
        // pool.end() encerra todas as conexões abertas antes de o script terminar.
        await pool.end();
    }
}

// Chama a função para iniciar a leitura do esquema SQL e a criação das tabelas.
initDatabase();