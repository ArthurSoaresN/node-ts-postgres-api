import { Router } from 'express';
// Router agrupa endpoints do Express para que sejam registrados juntos na aplicação.
import { DatabaseError } from 'pg';
// DatabaseError permite identificar erros específicos retornados pelo PostgreSQL.

// Importa funções da camada de serviços, responsável por consultar e alterar usuários no banco.
import {
  createUser,
  deleteUser,
  getAllUsers,
  getUserById,
  updateUser,
} from '../services/userService';

// Importa a função que consulta as tarefas associadas a um usuário.
import { getTasksByUserId } from '../services/taskService';

// Cria e exporta o roteador para que outro módulo possa conectá-lo à aplicação Express.
export const userRoutes = Router();

// GET /users — lista todos os usuários.
// async permite usar await para aguardar as operações assíncronas dos serviços.
userRoutes.get('/', async (_req, res) => {
  try {
    // Chama o serviço e aguarda o resultado. _req indica que o parâmetro da requisição não é usado.
    const users = await getAllUsers();
    // status(200) indica sucesso; json serializa o resultado para uma resposta JSON.
    res.status(200).json(users);
  } catch (error) {
    // catch executa se algo falhar no bloco try; o erro é registrado e uma resposta genérica é enviada.
    console.error('Erro ao listar usuários:', error);
    res.status(500).json({ error: 'Erro interno ao listar usuários.' });
  }
});

// GET /users/:id — busca um usuário pelo ID. O segmento :id é um parâmetro da rota.
userRoutes.get('/:id', async (req, res) => {
  // Parâmetros de URL chegam como texto, então Number converte o valor para número.
  const id = Number(req.params.id);
  // Rejeita IDs que não sejam inteiros ou que sejam zero/negativos (|| significa “ou”).
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'ID inválido.' });
    return;
  }
  try {
    // Busca o usuário; !user significa que o serviço não retornou um usuário.
    const user = await getUserById(id);
    if (!user) {
      res.status(404).json({ error: 'Usuário não encontrado.' });
      return;
    }
    // Se encontrou o usuário, devolve-o ao cliente em JSON.
    res.status(200).json(user);
  } catch (error) {
    // Trata falhas inesperadas na consulta.
    console.error('Erro ao buscar usuário:', error);
    res.status(500).json({ error: 'Erro interno ao buscar usuário.' });
  }
});

// GET /users/:id/tasks — lista as tarefas de um usuário. Primeiro confirma que o usuário existe.
userRoutes.get('/:id/tasks', async (req, res) => {
  // Converte o parâmetro textual da URL para número e valida o formato do ID.
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'ID inválido.' });
    return;
  }
  try {
    // A verificação evita confundir um usuário inexistente com um usuário sem tarefas.
    const user = await getUserById(id);
    if (!user) {
      res.status(404).json({ error: 'Usuário não encontrado.' });
      return;
    }
    // Busca as tarefas vinculadas a esse ID e as retorna em JSON.
    const tasks = await getTasksByUserId(id);
    res.status(200).json(tasks);
  } catch (error) {
    // Trata falhas na busca do usuário ou das tarefas.
    console.error('Erro ao listar tarefas do usuário:', error);
    res.status(500).json({ error: 'Erro interno ao listar tarefas do usuário.' });
  }
});

// POST /users — cria um usuário usando os dados enviados no corpo da requisição.
userRoutes.post('/', async (req, res) => {
  // Desestruturação extrai name e email de req.body. ?? fornece {} se o corpo for null ou undefined,
  // evitando erro ao tentar acessar propriedades de um valor ausente.
  const { name, email } = req.body ?? {};
  // Confere se os dois valores são strings e se não ficam vazios depois de remover espaços externos.
  if (
    typeof name !== 'string' ||
    !name.trim() ||
    typeof email !== 'string' ||
    !email.trim()
  ) {
    res.status(400).json({ error: 'Os campos name e email são obrigatórios.' });
    return;
  }
  try {
    // trim() remove espaços no começo e no fim; o objeto abaixo é passado como argumento ao serviço.
    const user = await createUser({
      name: name.trim(),
      email: email.trim(),
    });
    // 201 significa que o recurso foi criado com sucesso.
    res.status(201).json(user);
  } catch (error) {
    // O código 23505 do PostgreSQL indica violação de unicidade, neste caso um e-mail já cadastrado.
    // instanceof verifica se o erro é do tipo DatabaseError antes de consultar seu código.
    if (error instanceof DatabaseError && error.code === '23505') {
      res.status(409).json({ error: 'Este e-mail já está cadastrado.' });
      return;
    }
    // Qualquer outro erro é registrado no servidor e respondido como falha interna.
    console.error('Erro ao criar usuário:', error);
    res.status(500).json({ error: 'Erro interno ao criar usuário.' });
  }
});

// PUT /users/:id — atualiza os campos enviados para o usuário indicado.
userRoutes.put('/:id', async (req, res) => {
  // Converte o parâmetro de rota para número e rejeita IDs inválidos.
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'ID inválido.' });
    return;
  }
  // Extrai do corpo os campos que podem ser atualizados.
  const { name, email } = req.body ?? {};
  // undefined quer dizer que o campo não foi enviado; é necessário enviar ao menos um campo.
  if (name === undefined && email === undefined) {
    res.status(400).json({ error: 'Informe ao menos name ou email para atualizar.' });
    return;
  }
  // Valida cada campo presente: deve ser string e não pode ficar vazia após trim().
  if (
    (name !== undefined && (typeof name !== 'string' || !name.trim())) ||
    (email !== undefined && (typeof email !== 'string' || !email.trim()))
  ) {
    res.status(400).json({ error: 'name e email devem ser textos não vazios.' });
    return;
  }
  try {
    // O operador ternário tem a forma condição ? valor_se_verdadeiro : valor_se_falso.
    // Assim, campos ausentes permanecem undefined e os campos enviados são aparados.
    const updatedUser = await updateUser(id, {
      name: name !== undefined ? name.trim() : undefined,
      email: email !== undefined ? email.trim() : undefined,
    });
    // Se o serviço não retornou usuário, não existe registro com esse ID.
    if (!updatedUser) {
      res.status(404).json({ error: 'Usuário não encontrado.' });
      return;
    }
    // Retorna o registro atualizado com status 200 (sucesso).
    res.status(200).json(updatedUser);
  } catch (error) {
    // Responde especificamente à duplicidade de e-mail; outros erros seguem para o tratamento genérico.
    if (error instanceof DatabaseError && error.code === '23505') {
      res.status(409).json({ error: 'Este e-mail já está em uso por outro usuário.' });
      return;
    }
    console.error('Erro ao atualizar usuário:', error);
    res.status(500).json({ error: 'Erro interno ao atualizar usuário.' });
  }
});

// DELETE /users/:id — remove o usuário indicado. As tarefas relacionadas também podem ser removidas
// em cascata, dependendo da configuração da chave estrangeira no banco de dados.
userRoutes.delete('/:id', async (req, res) => {
  // Converte e valida o ID recebido pela URL, como nas outras rotas que usam :id.
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'ID inválido.' });
    return;
  }
  try {
    // O serviço indica pelo resultado se encontrou e removeu o usuário.
    const deleted = await deleteUser(id);
    if (!deleted) {
      res.status(404).json({ error: 'Usuário não encontrado.' });
      return;
    }
    // 204 confirma que a remoção ocorreu e que a resposta não contém corpo.
    res.status(204).send();
  } catch (error) {
    // Registra detalhes para diagnóstico no servidor e envia uma mensagem genérica ao cliente.
    console.error('Erro ao deletar usuário:', error);
    res.status(500).json({ error: 'Erro interno ao deletar usuário.' });
  }
});