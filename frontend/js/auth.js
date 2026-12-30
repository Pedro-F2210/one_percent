const formRegisto = document.getElementById('form-registo');

if (formRegisto) {
    formRegisto.addEventListener('submit', async (evento) => {
        // 1. Impede que a página recarregue sozinha ao clicar em Registar
        evento.preventDefault();

        // 2. Capturar os valores escritos pelo utilizador
        const nome = document.getElementById('inome').value;
        const email = document.getElementById('iemail').value;
        const senha = document.getElementById('isenha').value;
        const confirmarSenha = document.getElementById('icsenha').value;

        // 3. Validar se as duas palavras-passe são iguais
        if (senha !== confirmarSenha) {
            alert('As palavras-passe não coincidem!');
            return;
        }

        // 4. Enviar os dados para a tua API Node.js
        try {
            const resposta = await fetch('https://one-percent-api.onrender.com/api/registo', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ nome, email, senha })
            });

            const dados = await resposta.json();

            if (resposta.ok) {
                alert('Conta criada com sucesso! Faz login para entrar.');
                window.location.href = 'login.html'; // Redireciona para o login
            } else {
                alert(dados.erro || 'Erro ao criar conta.');
            }
        } catch (erro) {
            console.error('Erro de ligação:', erro);
            alert('Não foi possível ligar ao servidor. Verifica se o Node.js está a correr.');
        }
    });
}

// --- LÓGICA DE LOGIN ---
const formLogin = document.getElementById('form-login');

if (formLogin) {
    formLogin.addEventListener('submit', async (evento) => {
        evento.preventDefault();

        // Preenche com os IDs exatos do teu login.html
        const email = document.getElementById('iemail').value;
        const senha = document.getElementById('isenha').value;

        try {
            const resposta = await fetch('https://one-percent-api.onrender.com/api/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email, senha })
            });

            const dados = await resposta.json();

            if (resposta.ok) {
                // Guarda os dados do utilizador na memória do navegador para o Dashboard usar!
                localStorage.setItem('utilizador_one_percent', JSON.stringify(dados.utilizador));
                
                alert('Bem-vindo de volta, ' + dados.utilizador.nome + '!');
                window.location.href = 'index.html'; // Entra no Dashboard
            } else {
                alert(dados.erro || 'E-mail ou palavra-passe incorretos.');
            }
        } catch (erro) {
            console.error('Erro no login:', erro);
            alert('Erro ao ligar ao servidor.');
        }
    });
}