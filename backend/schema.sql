-- Gestão de Apiários - FACET-SNP-310 (2026.2)
-- Uso: mysql -u USUARIO -p < backend/schema.sql

-- Garante que os acentos dos dados de exemplo sejam lidos como UTF-8,
-- qualquer que seja a configuração padrão do cliente mysql.
SET NAMES utf8mb4;

CREATE DATABASE IF NOT EXISTS gestao_apiarios
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE gestao_apiarios;

DROP TABLE IF EXISTS colmeias;
DROP TABLE IF EXISTS apiarios;
DROP TABLE IF EXISTS usuarios;

-- Usuários que fazem login na aplicação (senha sempre em hash bcrypt)
CREATE TABLE usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  senha_hash VARCHAR(100) NOT NULL,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Entidade secundária: apiários (locais onde as colmeias ficam instaladas)
CREATE TABLE apiarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(100) NOT NULL,
  cep CHAR(9) NOT NULL,
  logradouro VARCHAR(150) NULL,
  bairro VARCHAR(100) NULL,
  cidade VARCHAR(100) NOT NULL,
  uf CHAR(2) NOT NULL,
  capacidade INT NOT NULL -- número máximo de colmeias
);

-- Entidade principal: colmeias (cada colmeia pertence a um apiário)
CREATE TABLE colmeias (
  id INT AUTO_INCREMENT PRIMARY KEY,
  identificacao VARCHAR(60) NOT NULL,
  especie VARCHAR(80) NOT NULL,
  data_instalacao DATE NOT NULL,
  producao_kg DECIMAL(8, 2) NOT NULL DEFAULT 0, -- mel colhido na última safra
  quadros INT NOT NULL,                         -- quantidade de quadros/caixilhos
  rainha_presente BOOLEAN NOT NULL DEFAULT TRUE,
  observacoes TEXT NULL,
  apiario_id INT NOT NULL,
  CONSTRAINT fk_colmeias_apiarios FOREIGN KEY (apiario_id) REFERENCES apiarios (id)
    ON UPDATE CASCADE ON DELETE RESTRICT
);

-- Usuário de teste (fictício): admin@apiario.com / senha 123456
INSERT INTO usuarios (nome, email, senha_hash) VALUES
  ('Apicultor Teste', 'admin@apiario.com', '$2b$10$dw25FZOgNxkBo3i0inaE6OsuSzcHLBjlpFuua28g/jnQAJhR3743O');

INSERT INTO apiarios (nome, cep, logradouro, bairro, cidade, uf, capacidade) VALUES
  ('Apiário Flor do Cerrado', '78550-000', 'Estrada Adalgisa', 'Zona Rural', 'Sinop', 'MT', 40),
  ('Meliponário Jataí Dourada', '78890-000', 'Linha Tenente Lira', 'Zona Rural', 'Sorriso', 'MT', 25),
  ('Apiário Serra Azul', '78050-000', 'Rodovia Emanuel Pinheiro', 'Coxipó do Ouro', 'Cuiabá', 'MT', 60);

INSERT INTO colmeias (identificacao, especie, data_instalacao, producao_kg, quadros, rainha_presente, observacoes, apiario_id) VALUES
  ('FC-01', 'Apis mellifera (africanizada)', '2025-03-12', 28.50, 10, TRUE, 'Colônia forte, boa postura.', 1),
  ('FC-02', 'Apis mellifera (africanizada)', '2025-03-12', 19.75, 10, TRUE, NULL, 1),
  ('FC-03', 'Apis mellifera (africanizada)', '2026-01-20', 0.00, 8, FALSE, 'Rainha não localizada na última revisão. Introduzir nova rainha.', 1),
  ('JD-01', 'Jataí (Tetragonisca angustula)', '2024-09-05', 1.20, 5, TRUE, 'Abelha sem ferrão, caixa modelo INPA.', 2),
  ('JD-02', 'Mandaçaia (Melipona quadrifasciata)', '2025-11-18', 2.40, 6, TRUE, NULL, 2),
  ('SA-01', 'Apis mellifera (africanizada)', '2023-08-30', 34.00, 12, TRUE, 'Melhor produtora do apiário.', 3);
