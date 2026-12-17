// Carrega as variáveis do arquivo .env em process.env.
// Este import executa o módulo mesmo sem receber um valor dele.
import 'dotenv/config';

// Importa a biblioteca Express para criar e configurar a API.
import express from 'express';
import type { ErrorRequestHandler } from 'express';
import { userRoutes } from './routes/userRoutes';
import { taskRoutes } from './routes/taskRoutes';
import cors from 'cors';

// Cria a aplicação que receberá as configurações, rotas e requisições HTTP.
const app = express();

// Lê PORT das variáveis de ambiente e converte o texto para número.
// Se o resultado for falsy (por exemplo, se PORT não estiver definido), usa 3000.
const PORT = Number(process.env.PORT) || 3000;
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:5173';

// Middleware que interpreta corpos de requisição em JSON e os deixa disponíveis
// em req.body nas rotas.
app.use(cors({ origin: CORS_ORIGIN }));
app.use(express.json());

// Define uma rota HTTP GET no caminho /health, usada para verificar se a API está ativa.
// _req é o objeto da requisição (com _ para indicar que não será usado); res representa
// a resposta. A sintaxe (parâmetros) => ... cria uma função arrow como callback.
app.get('/health', (_req, res) => {
    // Encadeia métodos para definir o status HTTP 200 (sucesso) e enviar uma resposta JSON.
    res.status(200).json({
        status: 'ok',
        message: 'API node-ts-postgres-api rodando',
    });
});

// Registra as rotas relacionadas a usuários.
app.use('/users', userRoutes);

app.use('/tasks', taskRoutes);

// Rota fallback (404) — executa apenas se nenhuma rota acima correspondeu
app.use((req, res) => {
  res.status(404).json({
    error: `Rota ${req.method} ${req.originalUrl} não encontrada.`,
  });
});

// Middleware global de erros (precisa ter os 4 parâmetros para o Express reconhecer)
const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof SyntaxError && 'body' in err) {
    res.status(400).json({ error: 'JSON inválido no corpo da requisição.' });
    return;
  }

  console.error('Erro não tratado na API:', err);
  res.status(500).json({ error: 'Erro interno do servidor.' });
};

app.use(errorHandler);

// Começa a escutar requisições na porta configurada. O callback é executado quando
// o servidor estiver iniciado.
app.listen(PORT, () => {
    // Template literal (crases) permite inserir o valor de PORT com a sintaxe ${...}.
    console.log(`Servidor rodando em http://localhost:${PORT}`);
});
