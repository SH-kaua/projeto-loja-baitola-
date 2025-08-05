const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
const path = require('path');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// Configuração do banco de dados
const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'techparts'
};

// Conexão com o MySQL
let connection;
async function initDB() {
  try {
    connection = await mysql.createConnection(dbConfig);
    console.log('Conectado ao MySQL');
    
    // Criar tabelas se não existirem
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS categorias (
        id INT AUTO_INCREMENT PRIMARY KEY,
        nome VARCHAR(50) NOT NULL,
        descricao TEXT
      )
    `);
    
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS produtos (
        id INT AUTO_INCREMENT PRIMARY KEY,
        nome VARCHAR(100) NOT NULL,
        descricao TEXT,
        preco DECIMAL(10,2) NOT NULL,
        categoria_id INT,
        quantidade_estoque INT DEFAULT 0,
        imagem VARCHAR(255),
        ativo BOOLEAN DEFAULT TRUE,
        FOREIGN KEY (categoria_id) REFERENCES categorias(id)
      )
    `);
    
    // Inserir dados iniciais
    await inserirDadosIniciais();
    
  } catch (error) {
    console.error('Erro ao conectar ao MySQL:', error);
    process.exit(1);
  }
}

// Rotas da API
app.get('/api/produtos', async (req, res) => {
  try {
    const [rows] = await connection.execute(`
      SELECT p.*, c.nome as categoria_nome 
      FROM produtos p
      LEFT JOIN categorias c ON p.categoria_id = c.id
      WHERE p.ativo = TRUE
      ORDER BY c.nome, p.nome
    `);
    res.json(rows);
  } catch (error) {
    console.error('Erro ao buscar produtos:', error);
    res.status(500).json({ error: 'Erro no servidor' });
  }
});

app.post('/api/carrinho', async (req, res) => {
  const { itens } = req.body;
  
  if (!itens || !itens.length) {
    return res.status(400).json({ error: 'Nenhum item no carrinho' });
  }

  try {
    // Simular processamento de pedido
    const pedido = {
      id: Date.now(),
      itens,
      data: new Date().toISOString(),
      status: 'recebido'
    };
    
    res.json({ 
      success: true, 
      message: 'Pedido recebido com sucesso!',
      pedido
    });
    
  } catch (error) {
    console.error('Erro no processamento do pedido:', error);
    res.status(500).json({ error: 'Erro ao processar pedido' });
  }
});

// Iniciar servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, async () => {
  await initDB();
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});

// Função para inserir dados iniciais
async function inserirDadosIniciais() {
  // Verificar se já existem categorias
  const [categorias] = await connection.execute('SELECT * FROM categorias LIMIT 1');
  
  if (categorias.length === 0) {
    // Inserir categorias
    await connection.execute(`
      INSERT INTO categorias (nome, descricao) VALUES 
      ('Placa de Vídeo', 'GPUs para desktop e workstations'),
      ('Fonte de Alimentação', 'Fontes para diversos gabinetes'),
      ('Monitor', 'Monitores para computador'),
      ('Armazenamento', 'SSDs, HDs e unidades de estado sólido'),
      ('Placa-mãe', 'Placas-mãe para diferentes processadores'),
      ('Coolers', 'Sistemas de refrigeração para PC')
    `);
    
    // Inserir produtos
    await connection.execute(`
      INSERT INTO produtos (nome, descricao, preco, categoria_id, quantidade_estoque) VALUES
      ('RTX 2060', 'Placa de vídeo NVIDIA RTX 2060 6GB GDDR6', 1599.90, 1, 15),
      ('RX 6600', 'Placa de vídeo AMD Radeon RX 6600 8GB GDDR6', 1399.90, 1, 0),
      ('RTX 5060', 'Placa de vídeo NVIDIA RTX 5060 8GB GDDR6X', 2299.90, 1, 8),
      ('Fonte 500W 80 Plus Bronze', 'Fonte de alimentação 500W certificada 80 Plus Bronze', 249.90, 2, 20),
      ('Monitor 24" Full HD', 'Monitor LED 24 polegadas, Full HD 1920x1080, 75Hz', 799.90, 3, 10),
      ('SSD 1TB NVMe', 'SSD NVMe M.2 1TB, leitura 3500MB/s', 399.90, 4, 25),
      ('Placa-mãe AMD B550', 'Placa-mãe AMD AM4, Chipset B550, ATX', 899.90, 5, 10),
      ('Fan 60mm', 'Cooler fan 60mm, 2000RPM, LED azul', 29.90, 6, 50)
    `);
    
    console.log('Dados iniciais inseridos com sucesso');
  }
}