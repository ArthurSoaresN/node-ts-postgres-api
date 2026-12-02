import { pool } from './connection';
import { createUser } from '../services/userService';
import { createTask } from '../services/taskService';

const seedUsers = [
  {
    name: 'Lucas Mendes',
    email: 'lucas.mendes@dev.com',
    tasks: [
      {
        title: 'Configurar ESLint e Prettier',
        description: 'Padronizar formatação de código no repositório TypeScript',
      },
      {
        title: 'Estudar índices no PostgreSQL',
        description: 'Comparar tempo de consulta com e sem índice B-Tree',
      },
    ],
  },
  {
    name: 'Ana Costa',
    email: 'ana.costa@dev.com',
    tasks: [
      {
        title: 'Criar rotas REST com Express',
        description: 'Implementar endpoints GET, POST, PUT e DELETE para usuários',
      },
      {
        title: 'Escrever testes de integração',
        description: 'Validar status HTTP 200, 201, 400 e 404 na API',
      },
    ],
  },
  {
    name: 'Rafael Souza',
    email: 'rafael.souza@dev.com',
    tasks: [
      {
        title: 'Refatorar queries SQL parametrizadas',
        description: 'Garantir proteção contra SQL Injection em todos os services',
      },
      {
        title: 'Documentar endpoints da API',
        description: 'Adicionar exemplos de request e response JSON no README',
      },
    ],
  },
  {
    name: 'Beatriz Lima',
    email: 'beatriz.lima@dev.com',
    tasks: [
      {
        title: 'Integrar front-end React com a API',
        description: 'Configurar CORS e consumir lista de tarefas via fetch',
      },
      {
        title: 'Implementar tratamento global de erros',
        description: 'Mapear códigos SQLSTATE 23505 e 23503 para respostas HTTP',
      },
    ],
  },
];

async function seedDatabase(): Promise<void> {
  try {
    console.log('Iniciando seed do banco de dados...');
    for (const item of seedUsers) {
      const user = await createUser({
        name: item.name,
        email: item.email,
      });
      for (const task of item.tasks) {
        await createTask({
          title: task.title,
          description: task.description,
          user_id: user.id,
        });
      }
      console.log(
        `Criado usuário "${user.name}" (id: ${user.id}) com ${item.tasks.length} tarefas.`,
      );
    }
    console.log('Seed concluído com sucesso! (4 usuários e 8 tarefas criados)');
  } catch (error) {
    console.error('Erro ao executar seed:', error);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}
seedDatabase();