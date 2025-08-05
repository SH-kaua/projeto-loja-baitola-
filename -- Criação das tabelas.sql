-- Criação das tabelas
CREATE TABLE categorias (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(50) NOT NULL,
    descricao TEXT
);

CREATE TABLE produtos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    descricao TEXT,
    preco DECIMAL(10,2) NOT NULL,
    categoria_id INT,
    quantidade_estoque INT DEFAULT 0,
    imagem VARCHAR(255),
    data_cadastro DATETIME DEFAULT CURRENT_TIMESTAMP,
    ativo BOOLEAN DEFAULT TRUE,
    FOREIGN KEY (categoria_id) REFERENCES categorias(id)
);

-- Inserção das categorias
INSERT INTO categorias (nome, descricao) VALUES
('Placa de Vídeo', 'GPUs para desktop e workstations'),
('Fonte de Alimentação', 'Fontes para diversos gabinetes'),
('Monitor', 'Monitores para computador'),
('Armazenamento', 'SSDs, HDs e unidades de estado sólido'),
('Placa-mãe', 'Placas-mãe para diferentes processadores'),
('Coolers', 'Sistemas de refrigeração para PC');

-- Inserção dos produtos (incluindo alguns sem estoque)
INSERT INTO produtos (nome, descricao, preco, categoria_id, quantidade_estoque, ativo) VALUES
-- Placas de Vídeo
('RTX 2060', 'Placa de vídeo NVIDIA RTX 2060 6GB GDDR6', 1599.90, 1, 15, TRUE),
('RX 6600', 'Placa de vídeo AMD Radeon RX 6600 8GB GDDR6', 1399.90, 1, 0, TRUE),  -- Sem estoque
('RTX 5060', 'Placa de vídeo NVIDIA RTX 5060 8GB GDDR6X', 2299.90, 1, 8, TRUE),

-- Fontes
('Fonte 500W 80 Plus Bronze', 'Fonte de alimentação 500W certificada 80 Plus Bronze', 249.90, 2, 20, TRUE),
('Fonte 750W 80 Plus Gold', 'Fonte de alimentação 750W certificada 80 Plus Gold', 499.90, 2, 0, TRUE),  -- Sem estoque

-- Monitores
('Monitor 24" Full HD', 'Monitor LED 24 polegadas, Full HD 1920x1080, 75Hz', 799.90, 3, 10, TRUE),
('Monitor 180Hz', 'Monitor Gamer 24.5" Full HD, 180Hz, 1ms', 1499.90, 3, 0, TRUE),  -- Sem estoque

-- Armazenamento
('SSD 1TB NVMe', 'SSD NVMe M.2 1TB, leitura 3500MB/s', 399.90, 4, 25, TRUE),
('SSD 500GB SATA', 'SSD SATA III 500GB, leitura 550MB/s', 199.90, 4, 0, TRUE),  -- Sem estoque
('HD 2TB 7200RPM', 'HD SATA 3.5" 2TB, 7200RPM, 64MB cache', 299.90, 4, 18, TRUE),

-- Placas-mãe
('Placa-mãe AMD B550', 'Placa-mãe AMD AM4, Chipset B550, ATX', 899.90, 5, 10, TRUE),
('Placa-mãe Intel B760', 'Placa-mãe Intel LGA1700, Chipset B760, ATX', 999.90, 5, 0, TRUE),  -- Sem estoque

-- Coolers
('Fan 60mm', 'Cooler fan 60mm, 2000RPM, LED azul', 29.90, 6, 50, TRUE),
('Air Cooler 120mm', 'Cooler para processador com dissipador de cobre e fan 120mm', 149.90, 6, 15, TRUE),
('Water Cooler 240mm', 'Water Cooler 240mm, RGB, para diversos sockets', 499.90, 6, 0, TRUE);  -- Sem estoque