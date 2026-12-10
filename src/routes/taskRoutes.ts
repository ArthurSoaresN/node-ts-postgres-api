import { Router } from 'express';
import { DatabaseError } from 'pg';
import {
  createTask,
  deleteTask,
  getAllTasks,
  getTaskById,
  getTasksByUserId,
  updateTask,
} from '../services/taskService';

export const taskRoutes = Router();

// GET /tasks (ou GET /tasks?userId=1) — lista todas as tarefas ou filtra por usuário
taskRoutes.get('/', async (req, res) => {
  try {
    if (req.query.userId !== undefined) {
      const userId = Number(req.query.userId);
      if (!Number.isInteger(userId) || userId <= 0) {
        res.status(400).json({ error: 'userId inválido.' });
        return;
      }
      const tasks = await getTasksByUserId(userId);
      res.status(200).json(tasks);
      return;
    }
    const tasks = await getAllTasks();
    res.status(200).json(tasks);
  } catch (error) {
    console.error('Erro ao listar tarefas:', error);
    res.status(500).json({ error: 'Erro interno ao listar tarefas.' });
  }
})

// GET /tasks/:id — busca 1 tarefa pelo ID
taskRoutes.get('/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'ID inválido.' });
    return;
  }
  try {
    const task = await getTaskById(id);
    if (!task) {
      res.status(404).json({ error: 'Tarefa não encontrada.' });
      return;
    }
    res.status(200).json(task);
  } catch (error) {
    console.error('Erro ao buscar tarefa:', error);
    res.status(500).json({ error: 'Erro interno ao buscar tarefa.' });
  }
});

// POST /tasks — cria uma nova tarefa vinculada a um usuário existente
taskRoutes.post('/', async (req, res) => {
  const { title, description, user_id } = req.body ?? {};
  if (typeof title !== 'string' || !title.trim()) {
    res.status(400).json({ error: 'O campo title é obrigatório.' });
    return;
  }
  if (description !== undefined && description !== null && typeof description !== 'string') {
    res.status(400).json({ error: 'O campo description deve ser texto ou null.' });
    return;
  }
  if (typeof user_id !== 'number' || !Number.isInteger(user_id) || user_id <= 0) {
    res.status(400).json({ error: 'O campo user_id deve ser um número inteiro positivo.' });
    return;
  }
  try {
    const task = await createTask({
      title: title.trim(),
      description: typeof description === 'string' ? description.trim() : description,
      user_id,
    });
    res.status(201).json(task);
  } catch (error) {
    if (error instanceof DatabaseError && error.code === '23503') {
      res.status(400).json({ error: 'Usuário (user_id) informado não existe.' });
      return;
    }
    console.error('Erro ao criar tarefa:', error);
    res.status(500).json({ error: 'Erro interno ao criar tarefa.' });
  }
});

// PUT /tasks/:id — atualiza parcialmente uma tarefa
taskRoutes.put('/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'ID inválido.' });
    return;
  }
  const { title, description, completed } = req.body ?? {};
  if (title === undefined && description === undefined && completed === undefined) {
    res.status(400).json({
      error: 'Informe ao menos title, description ou completed para atualizar.',
    });
    return;
  }
  if (title !== undefined && (typeof title !== 'string' || !title.trim())) {
    res.status(400).json({ error: 'title deve ser um texto não vazio.' });
    return;
  }
  if (description !== undefined && description !== null && typeof description !== 'string') {
    res.status(400).json({ error: 'description deve ser texto ou null.' });
    return;
  }
  if (completed !== undefined && typeof completed !== 'boolean') {
    res.status(400).json({ error: 'completed deve ser true ou false (boolean).' });
    return;
  }
  try {
    const updatedTask = await updateTask(id, {
      title: title !== undefined ? title.trim() : undefined,
      description: typeof description === 'string' ? description.trim() : description,
      completed,
    });
    if (!updatedTask) {
      res.status(404).json({ error: 'Tarefa não encontrada.' });
      return;
    }
    res.status(200).json(updatedTask);
  } catch (error) {
    console.error('Erro ao atualizar tarefa:', error);
    res.status(500).json({ error: 'Erro interno ao atualizar tarefa.' });
  }
});

// DELETE /tasks/:id — remove uma tarefa
taskRoutes.delete('/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'ID inválido.' });
    return;
  }
  try {
    const deleted = await deleteTask(id);
    if (!deleted) {
      res.status(404).json({ error: 'Tarefa não encontrada.' });
      return;
    }
    res.status(204).send();
  } catch (error) {
    console.error('Erro ao deletar tarefa:', error);
    res.status(500).json({ error: 'Erro interno ao deletar tarefa.' });
  }
});