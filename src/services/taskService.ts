import { pool } from '../database/connection';
import type { CreateTaskInput, Task, UpdateTaskInput } from '../types/task';

// CREATE

export async function createTask(data: CreateTaskInput): Promise<Task> {
    const result = await pool.query<Task>(
        'INSERT INTO tasks (title, description, user_id) VALUES ($1, $2, $3) RETURNING *', [data.title, data.description ?? null, data.user_id],
    );

    const createdTask = result.rows[0];
    if (!createdTask) {
        throw new Error('Falha ao criar tarefa');
    }

    return createdTask;
}

// READ (todas)

export async function getAllTasks(): Promise<Task[]> {
    const result = await pool.query<Task>(
        'SELECT id, title, description, completed, user_id, created_at FROM tasks ORDER BY id ASC',);

    return result.rows;
}

// READ (por user)

export async function getTasksByUserId(userId: number): Promise<Task[]> {
    const result = await pool.query<Task>(
        'SELECT id, title, description, completed, user_id, created_at FROM tasks WHERE user_id = $1 ORDER BY id ASC', [userId],);

        return result.rows;    
    }

// READ (por id) — busca 1 tarefa específica ou retorna null se não existir
export async function getTaskById(id: number): Promise<Task | null> {
  const result = await pool.query<Task>(
    'SELECT id, title, description, completed, user_id, created_at FROM tasks WHERE id = $1',
    [id],
  );
  return result.rows[0] ?? null;
}

// UPDATE
export async function updateTask(id: number, data: UpdateTaskInput): Promise<Task | null> {
        const result = await pool.query<Task>('UPDATE tasks SET title = COALESCE($1, title), description = CASE WHEN $2::boolean THEN $3::text ELSE description END, completed = COALESCE($4, completed) WHERE id = $5 RETURNING *', [data.title ?? null, data.description !== undefined, data.description ?? null, data.completed ?? null, id]);

        return result.rows[0] ?? null;
    }

// DELETE

export async function deleteTask(id: number): Promise<boolean> {
    const result = await pool.query(
        'DELETE FROM tasks WHERE id = $1', [id]);
    return (result.rowCount ?? 0) > 0;
}
