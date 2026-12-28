require('dotenv').config();

const bcrypt = require('bcrypt');
const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();

// Permite que o servidor entenda dados enviados em formato JSON e aceite pedidos do frontend
app.use(cors());
app.use(express.json());

// 1. Configuração da ligação ao MySQL (XAMPP padrão)
const db = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

// 2. Testar se a base de dados responde
db.connect((erro) => {
    if (erro) {
        console.error('Erro ao ligar ao MySQL:', erro);
        return;
    }
    console.log('Ligado com sucesso à base de dados MySQL (one_percent_db)!');
});

// 3. Primeira rota de teste (Health Check)
app.get('/api/health', (req, res) => {
    res.json({ status: 'API do One Percent a funcionar a 100%!' });
});

// Rota para Registar Novo Utilizador
app.post('/api/registo', async (req, res) => {
    const { nome, email, senha } = req.body;

    try {
        // Encripta a palavra-passe antes de enviar para o MySQL
        const senhaEncriptada = await bcrypt.hash(senha, 10);

        const sql = 'INSERT INTO utilizadores (nome, email, senha_hash) VALUES (?, ?, ?)';

        db.query(sql, [nome, email, senhaEncriptada], (erro, resultado) => {
            if (erro) {
                console.error('Erro ao registar:', erro);
                return res.status(500).json({ erro: 'Erro ao criar conta ou e-mail já registado.' });
            }
            res.status(201).json({ 
                mensagem: 'Utilizador criado com sucesso!',
                utilizadorId: resultado.insertId 
            });
        });
    } catch (erro) {
        res.status(500).json({ erro: 'Erro ao processar palavra-passe.' });
    }
});

// 1. ROTA DE LOGIN (Verifica se o e-mail e a senha batem certo)
app.post('/api/login', (req, res) => {
    const { email, senha } = req.body;

    const sql = 'SELECT * FROM utilizadores WHERE email = ?';

    db.query(sql, [email], async (erro, resultados) => {
        if (erro) {
            console.error('ERRO NO LOGIN:', erro);
            return res.status(500).json({ erro: 'Erro interno no servidor.' });
        }
        if (resultados.length === 0) {
            return res.status(401).json({ erro: 'E-mail ou palavra-passe incorretos.' });
        }

        const utilizador = resultados[0];

        // Compara a senha escrita no formulário com o hash guardado no MySQL
        const senhaCorreta = await bcrypt.compare(senha, utilizador.senha_hash);

        if (!senhaCorreta) {
            return res.status(401).json({ erro: 'E-mail ou palavra-passe incorretos.' });
        }

        delete utilizador.senha_hash;

        res.json({ 
            mensagem: 'Login efetuado com sucesso!',
            utilizador: utilizador
        });
    });
});


// 2. ROTA PARA LISTAR TAREFAS DE UM UTILIZADOR
app.get('/api/tarefas/:utilizadorId', (req, res) => {
    const { utilizadorId } = req.params;

    // Desafio 2: Vai buscar todas as tarefas daquele utilizador_id
    const sql = 'SELECT * FROM tarefas WHERE utilizador_id = ? ORDER BY criada_em DESC';

    db.query(sql, [utilizadorId], (erro, resultados) => {
        if (erro) {
            return res.status(500).json({ erro: 'Erro ao procurar tarefas.' });
        }
        res.json(resultados);
    });
});

// 3. ROTA PARA CRIAR UMA NOVA TAREFA
app.post('/api/tarefas', (req, res) => {
    const { utilizador_id, titulo, data_tarefa } = req.body;

    // Desafio 3: Insere uma nova tarefa na tabela 'tarefas'
    const sql = 'INSERT INTO tarefas (utilizador_id, titulo, data_tarefa) VALUES (?, ?, ?)';

    db.query(sql, [utilizador_id, titulo, data_tarefa], (erro, resultado) => {
        if (erro) {
            return res.status(500).json({ erro: 'Erro ao criar tarefa.' });
        }
        res.status(201).json({ 
            mensagem: 'Tarefa adicionada!',
            tarefaId: resultado.insertId 
        });
    });
});

// 5. OBTER PROGRESSO DE HOJE (Minutos focados)
app.get('/api/progresso/:utilizadorId/:data', (req, res) => {
    const { utilizadorId, data } = req.params;
    const sql = 'SELECT * FROM progresso_diario WHERE utilizador_id = ? AND data_registo = ?';

    db.query(sql, [utilizadorId, data], (erro, resultados) => {
        if (erro) return res.status(500).json({ erro: 'Erro ao buscar progresso.' });
        
        // Se ainda não há registo hoje, devolve 0 minutos
        if (resultados.length === 0) {
            return res.json({ minutos_focados: 0 });
        }
        res.json(resultados[0]);
    });
});

// 6. SOMAR MINUTOS DE FOCO DE HOJE
app.post('/api/progresso/foco', (req, res) => {
    const { utilizador_id, data_registo, minutos } = req.body;

    // Se já existe registo hoje, soma os minutos; se não existe, cria a linha!
    const sql = `
        INSERT INTO progresso_diario (utilizador_id, data_registo, minutos_focados) 
        VALUES (?, ?, ?) 
        ON DUPLICATE KEY UPDATE minutos_focados = minutos_focados + ?
    `;

    db.query(sql, [utilizador_id, data_registo, minutos, minutos], (erro) => {
        if (erro) return res.status(500).json({ erro: 'Erro ao guardar minutos de foco.' });
        res.json({ mensagem: 'Tempo de foco registado com sucesso!' });
    });
});


// 4. ROTA PARA ATUALIZAR ESTADO DA TAREFA (Concluída / Pendente)
app.put('/api/tarefas/:id', (req, res) => {
    const { id } = req.params;
    const { concluida } = req.body;

    const sql = 'UPDATE tarefas SET concluida = ? WHERE id = ?';

    db.query(sql, [concluida, id], (erro) => {
        if (erro) {
            return res.status(500).json({ erro: 'Erro ao atualizar tarefa.' });
        }
        res.json({ mensagem: 'Tarefa atualizada com sucesso!' });
    });
});


const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Servidor a correr em http://localhost:${PORT}`);
});

