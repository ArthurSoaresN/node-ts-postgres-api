// Importa o pool de conexões do PostgreSQL. As chaves indicam uma importação nomeada:
// estamos buscando especificamente o valor chamado `pool` no outro arquivo.
import { pool } from './database/connection';

// Importa as operações de CRUD de usuários. CRUD significa criar, ler, atualizar e excluir.
// Cada função é importada pelo nome e pode ser usada diretamente neste arquivo.
import {
  createUser,
  deleteUser,
  getAllUsers,
  getUserById,
  updateUser,
} from './services/userService';
// Importa as operações equivalentes para tarefas.
import {
  createTask,
  deleteTask,
  getAllTasks,
  getTaskById,
  getTasksByUserId,
  updateTask,
} from './services/taskService';

// `async` permite usar `await` dentro da função; `Promise<void>` informa que ela
// termina de forma assíncrona e não retorna um valor útil (`void`).
async function runCrudTest(): Promise<void> {
    // `try` reúne operações que podem falhar; erros são tratados no bloco `catch`.
    try {
        // Exibe um título no terminal para separar visualmente os testes de usuários.
        console.log('\n=== Testando functions do CRUD: USERS ===\n');

        // Create User

        // `Date.now()` retorna o horário atual em milissegundos. `${...}` interpola
        // esse valor dentro da string com crases, gerando um e-mail diferente a cada execução.
        const email = `maria.${Date.now()}@example.com`;
        // `const` declara uma referência que não será reatribuída. `await` espera a
        // inserção no banco terminar antes de guardar o usuário criado.
        const user = await createUser({ name: 'Maria Silva', email });
        console.log('1. Usuario criado:', user);

        // Read User (All e por id)

        // Aguarda a consulta de todos os usuários e mostra quantos foram encontrados.
        const allUsers = await getAllUsers();
        console.log('Usuarios por getAllUsers:', allUsers.length);

        // Consulta pelo identificador do novo usuário. `?.` acessa `name` somente
        // se o resultado não for `null` nem `undefined` (encadeamento opcional).
        const user_by_id = await getUserById(user.id);
        console.log('Usuario por id (1):', user_by_id?.name);

        // Update User (parcial)

        // Passa o id e um objeto com apenas o campo a alterar; a função atualiza o nome.
        const updatedUser = await updateUser(user.id, { name: 'Maria Oliveira' });
        console.log('Usuario atualizado:', updatedUser);

        // Indica no terminal que começa a seção de testes de tarefas.
        console.log('\n=== Testando functions do CRUD: TASKS ===\n');

        // Create Task

        // Cria uma tarefa relacionada ao usuário. O objeto `{ ... }` agrupa os campos
        // enviados à função; `user_id` associa a tarefa ao usuário recém-criado.
        const newTask = await createTask({
            title: 'Estudar JavaScript',
            description: 'Aprofundamento em Back-End',
            user_id: user.id
        });

        // Cria uma segunda tarefa para verificar também o comportamento de exclusão em cascata.
        const newTask2 = await createTask({
            title: 'Treinar',
            description: 'Treino na academia',
            user_id: user.id
        });

        // A notação `[a, b]` cria um array; aqui são exibidos os títulos das tarefas.
        console.log('Tasks criadas:', [newTask.title, newTask2.title]);

        // Read Task (todas e por id)

        // Busca todas as tarefas e exibe a quantidade retornada pelo array (`length`).
        const allTasks = await getAllTasks();
        console.log('Tarefas localizadas:', allTasks.length);

        // Busca as tarefas pertencentes ao usuário indicado pelo id.
        const userTask = await getTasksByUserId(user.id);
        console.log('Tarefa do Usuario por id:', userTask.length);

        // Busca individualmente a primeira tarefa pelo id e exibe seu título, se existir.
        const foundTask = await getTaskById(newTask.id);
        console.log('Tarefa 1 localizada:', foundTask?.title);

        // Update Task (completed = true e limpa description para null)
        // Atualiza dois campos: marca a tarefa como concluída e define a descrição como
        // `null` (valor explícito que representa ausência de conteúdo).
        const updatedTask = await updateTask(newTask.id, {
            completed: true,
            description: null
        });

        // A string com crases permite inserir propriedades usando `${...}`. `?.` evita
        // erro caso a atualização não retorne uma tarefa.
        console.log(`Tarefa atualizada: Task id:${updatedTask?.id}\nTask description:${updatedTask?.description}`);

        // Atualiza novamente a descrição, demonstrando uma alteração parcial de um campo.
        const updatedTask2 = await updateTask(newTask.id, {
            description: 'O estudo de Back-End foi feito com sucesso'
        });

        // Mostra a descrição retornada após a segunda atualização.
        console.log(`Teste alteração de description ${updatedTask2?.description}`);
    
        // Exclui a primeira tarefa e mostra o resultado informado pela função.
        /*
        const deletedTask = await deleteTask(newTask.id);
        console.log('Tarafeta 1 deletada?', deletedTask);
        */
        // Exclui o usuário. Se a chave estrangeira estiver configurada com
        // `ON DELETE CASCADE`, a tarefa restante também será removida pelo banco.
        /*
        const deletedUser = await deleteUser(user.id);
        console.log('Usuario deletado?', deletedUser);
        */
        // Confere se ainda há tarefas associadas ao id do usuário excluído.

        /*
        const remainingTasks = await getTasksByUserId(user.id);
        console.log('Terefas restantes do Usuario (resposta esperada 0 do CASCADE):', remainingTasks.length);
        */
        // Esta mensagem só aparece se as operações anteriores não lançarem um erro.
         console.log('\nTodos os testes de CRUD passaram com sucesso!');
    } catch (error) {
        // `catch` recebe o erro ocorrido no `try`, registra-o e marca o processo como falho.
        console.error('Erro durante o teste de CRUD:', error);
        process.exitCode = 1;
    } finally {
        // `finally` executa mesmo se ocorrer erro. Fecha as conexões para liberar recursos.
        await pool.end();
    }
}

// Inicia a função de teste. Sem esta chamada, a função apenas estaria declarada.
runCrudTest();