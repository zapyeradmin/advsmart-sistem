-- Criar a tabela de número de parcelas
CREATE TABLE IF NOT EXISTS numero_parcelas (
  id SERIAL PRIMARY KEY,
  numero INTEGER NOT NULL,
  nome VARCHAR(30) NOT NULL
);

-- Inserir as opções de 1 a 48 parcelas
INSERT INTO numero_parcelas (numero, nome) VALUES
(1, '1 Parcela'),
(2, '2 Parcelas'),
(3, '3 Parcelas'),
(4, '4 Parcelas'),
(5, '5 Parcelas'),
(6, '6 Parcelas'),
(7, '7 Parcelas'),
(8, '8 Parcelas'),
(9, '9 Parcelas'),
(10, '10 Parcelas'),
(11, '11 Parcelas'),
(12, '12 Parcelas'),
(13, '13 Parcelas'),
(14, '14 Parcelas'),
(15, '15 Parcelas'),
(16, '16 Parcelas'),
(17, '17 Parcelas'),
(18, '18 Parcelas'),
(19, '19 Parcelas'),
(20, '20 Parcelas'),
(21, '21 Parcelas'),
(22, '22 Parcelas'),
(23, '23 Parcelas'),
(24, '24 Parcelas'),
(25, '25 Parcelas'),
(26, '26 Parcelas'),
(27, '27 Parcelas'),
(28, '28 Parcelas'),
(29, '29 Parcelas'),
(30, '30 Parcelas'),
(31, '31 Parcelas'),
(32, '32 Parcelas'),
(33, '33 Parcelas'),
(34, '34 Parcelas'),
(35, '35 Parcelas'),
(36, '36 Parcelas'),
(37, '37 Parcelas'),
(38, '38 Parcelas'),
(39, '39 Parcelas'),
(40, '40 Parcelas'),
(41, '41 Parcelas'),
(42, '42 Parcelas'),
(43, '43 Parcelas'),
(44, '44 Parcelas'),
(45, '45 Parcelas'),
(46, '46 Parcelas'),
(47, '47 Parcelas'),
(48, '48 Parcelas');

-- Alterar a tabela processos para adicionar a coluna de número de parcelas
ALTER TABLE processos 
ADD COLUMN IF NOT EXISTS numero_parcelas_id INTEGER REFERENCES numero_parcelas(id),
ADD COLUMN IF NOT EXISTS valor_parcela_1 DECIMAL(10,2);