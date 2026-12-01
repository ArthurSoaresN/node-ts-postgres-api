// Importa o pool de conexões com o PostgreSQL.
// Esse pool permite reutilizar conexões em vez de abrir uma nova a cada consulta.
import { pool } from '../database/connection';

// Importações usadas apenas como tipos: elas ajudam o TypeScript a verificar os dados,
// mas não precisam ser executadas como código em tempo de execução.
// CreateUserInput define os dados para criar um usuário.
// UpdateUserInput define os dados opcionais para atualizar um usuário.
// User representa o formato completo de um usuário retornado pelo banco.
import type { CreateUserInput, UpdateUserInput, User } from '../types/user';

// ==========================
// CREATE - CRIAÇÃO DE USUÁRIO
// ==========================

// `async` indica que a função realiza uma operação assíncrona.
// Ela recebe um objeto `data` com o formato definido por `CreateUserInput`.
// `Promise<User>` indica que o resultado será entregue no futuro e será um `User`.
export async function createUser(data: CreateUserInput): Promise<User> {
    // `await` aguarda a consulta ao banco terminar antes de continuar.
    // `pool.query<User>` informa ao TypeScript que cada linha retornada será um `User`.
    // Os símbolos $1 e $2 são parâmetros seguros da consulta SQL.
    // O array [data.name, data.email] substitui $1 e $2, nessa ordem.
    // `RETURNING *` faz o SQL retornar o usuário que acabou de ser criado.
    const result = await pool.query<User>(
        'INSERT INTO users (name, email) VALUES ($1, $2) RETURNING *',
        [data.name, data.email],
    );

    // `result.rows` é um array com os registros retornados pelo PostgreSQL.
    // A posição [0] acessa o primeiro registro desse array.
    const createdUser = result.rows[0];

    // Se nenhuma linha foi retornada, existe um problema na operação de criação.
    if (!createdUser) {
        // `throw` interrompe a execução e lança um erro com esta mensagem.
        throw new Error('Falha ao criar usuário');
    }

    // `return` entrega o usuário criado para quem chamou esta função.
    return createdUser;
}

// ==========================
// READ - CONSULTA DE USUÁRIOS
// ==========================

// Esta função não recebe parâmetros e retorna uma promessa de array de usuários.
// `User[]` significa um array (`[]`) em que todos os itens têm o formato `User`.
export async function getAllUsers(): Promise<User[]> {
    // Seleciona somente os campos definidos e ordena os usuários pelo campo `id`.
    // `ASC` significa ordem ascendente: do menor id para o maior.
    const result = await pool.query<User>(
        'SELECT id, name, email, created_at FROM users ORDER BY id ASC',
    );

    // Todas as linhas encontradas são entregues diretamente como um array.
    return result.rows;
}

export async function getUserById(id: number): Promise<User | null> {
  const result = await pool.query<User>(
    'SELECT id, name, email, created_at FROM users WHERE id = $1',
    [id],
  );

  return result.rows[0] ?? null;
}

// ==========================
// UPDATE - ATUALIZAÇÃO DE USUÁRIO
// ==========================

// Recebe o id do usuário e um objeto contendo os campos que podem ser atualizados.
// `User | null` representa um resultado que pode ser um usuário ou `null`.
export async function updateUser(id: number, data: UpdateUserInput): Promise<User | null> {
    // `COALESCE` escolhe o primeiro valor que não seja `null`.
    // Assim, um campo não enviado mantém o valor antigo armazenado no banco.
    // `$1` representa name, `$2` representa email e `$3` representa id.
    // `WHERE` limita a atualização ao usuário que possui o id informado.
    const result = await pool.query<User>(
        'UPDATE users SET name = COALESCE($1, name), email = COALESCE($2, email) WHERE id = $3 RETURNING *',
        [data.name ?? null, data.email ?? null, id],
    );

    // `??` é o operador de coalescência nula: usa `null` se não existir primeira linha.
    // Portanto, a função retorna o usuário atualizado ou `null` quando o id não existe.
    return result.rows[0] ?? null;
}

// ==========================
// DELETE - EXCLUSÃO DE USUÁRIO
// ==========================

// Recebe o id que será excluído e promete retornar um booleano (`true` ou `false`).
export async function deleteUser(id: number): Promise<boolean> {
    // $1 representa o id dentro do array passado como segundo argumento.
    // `WHERE` evita que todos os usuários sejam excluídos acidentalmente.
    const result = await pool.query(
        'DELETE FROM users WHERE id = $1',
        [id],
    );

    // `rowCount` informa quantas linhas foram removidas pelo banco.
    // `?? 0` usa 0 caso rowCount seja null ou undefined.
    // `> 0` retorna true quando pelo menos uma linha foi excluída.
    return (result.rowCount ?? 0) > 0;
}