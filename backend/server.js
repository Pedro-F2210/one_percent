const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();

// Permite que o servidor entenda dados enviados em formato JSON e aceite pedidos do frontend
app.use(cors());
app.use(express.json());

// 1. Configuração da ligação ao MySQL (XAMPP padrão)
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '', // No XAMPP a password do root vem vazia por padrão
    database: 'one_percent_db'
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
app.post('/api/registo', (req, res) => {
    // 1. Extrair os dados enviados pelo formulário
    const { nome, email, senha } = req.body;

    // 2. Comando SQL para inserir na base de dados
    const sql = 'INSERT INTO utilizadores (nome, email, senha_hash) VALUES (?, ?, ?)';

    // 3. Executar o comando no MySQL
    db.query(sql, [nome, email, senha], (erro, resultado) => {
        if (erro) {
            console.error('Erro ao registar:', erro);
            return res.status(500).json({ erro: 'Erro ao criar conta ou e-mail já registado.' });
        }

        res.status(201).json({
            mensagem: 'Utilizador criado com sucesso!',
            utilizadorId: resultado.insertId
        });
    });
});


// 4. Ligar o servidor na porta 3000
app.listen(3000, () => {
    console.log('Servidor a correr em http://localhost:3000');
});
