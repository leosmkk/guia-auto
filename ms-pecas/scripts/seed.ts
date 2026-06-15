/**
 * Popula o catálogo com peças de demonstração.
 * Uso: copie .env.example para .env (com MONGODB_URI) e rode `npm run seed`.
 * Também aceita MONGODB_URI=... npm run seed
 */
import 'dotenv/config'; // carrega o arquivo .env automaticamente
import mongoose from 'mongoose';

const pecas = [
  { nome: 'Carburador Weber 446 duplo', categoria: 'alimentacao', marca: 'Weber', preco: 1850, estoque: 4, compatibilidade: ['Opala 4cc', 'Opala 6cc', 'Caravan'], imagemUrl: 'https://placehold.co/400x300/1f232b/e8a33d/png?text=Carburador', atributos: { bocas: 2, giclagem: 'original', recondicionado: true } },
  { nome: 'Bomba de combustível mecânica', categoria: 'alimentacao', marca: 'Brosol', preco: 280, estoque: 12, compatibilidade: ['Opala 4cc', 'Opala 6cc'], imagemUrl: 'https://placehold.co/400x300/1f232b/e8a33d/png?text=Bomba', atributos: { vazao: '60 L/h', tipo: 'mecânica' } },
  { nome: 'Junta do coletor de admissão', categoria: 'motor', marca: 'Sabó', preco: 45, estoque: 30, compatibilidade: ['Opala 6cc'], imagemUrl: 'https://placehold.co/400x300/1f232b/e8a33d/png?text=Junta', atributos: { material: 'papelão hidráulico' } },
  { nome: 'Comando de válvulas esportivo', categoria: 'motor', marca: 'Camit', preco: 1450, estoque: 3, compatibilidade: ['Opala 6cc'], imagemUrl: 'https://placehold.co/400x300/1f232b/e8a33d/png?text=Comando', atributos: { duracao: '280°', aplicacao: 'rua/strip' } },
  { nome: 'Amortecedor dianteiro', categoria: 'suspensao', marca: 'Cofap', preco: 320, estoque: 8, compatibilidade: ['Opala', 'Caravan'], imagemUrl: 'https://placehold.co/400x300/1f232b/e8a33d/png?text=Amortecedor', atributos: { lado: 'dianteiro', tipo: 'a gás' } },
  { nome: 'Pastilha de freio dianteira', categoria: 'freios', marca: 'Fras-le', preco: 95, estoque: 20, compatibilidade: ['Opala', 'Caravan'], imagemUrl: 'https://placehold.co/400x300/1f232b/e8a33d/png?text=Pastilha', atributos: { posicao: 'dianteira', material: 'semimetálica' } },
  { nome: 'Distribuidor eletrônico', categoria: 'eletrica', marca: 'Bosch', preco: 780, estoque: 5, compatibilidade: ['Opala 6cc'], imagemUrl: 'https://placehold.co/400x300/1f232b/e8a33d/png?text=Distribuidor', atributos: { tipo: 'eletrônico', avanco: 'vácuo' } },
  { nome: 'Alternador 65A', categoria: 'eletrica', marca: 'Bosch', preco: 620, estoque: 6, compatibilidade: ['Opala', 'Caravan'], imagemUrl: 'https://placehold.co/400x300/1f232b/e8a33d/png?text=Alternador', atributos: { amperagem: 65, tensao: '12V' } },
  { nome: 'Para-choque dianteiro cromado', categoria: 'lataria', marca: 'Original GM', preco: 2400, estoque: 2, compatibilidade: ['Opala 1985-1988'], imagemUrl: 'https://placehold.co/400x300/1f232b/e8a33d/png?text=Para-choque', atributos: { acabamento: 'cromado', condicao: 'NOS' } },
  { nome: 'Volante original Diplomata', categoria: 'interior', marca: 'Original GM', preco: 950, estoque: 1, compatibilidade: ['Opala Diplomata'], imagemUrl: 'https://placehold.co/400x300/1f232b/e8a33d/png?text=Volante', atributos: { material: 'couro', ano: '1986-1988' } },
];

async function seed() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('Defina MONGODB_URI');
  await mongoose.connect(uri);
  const colecao = mongoose.connection.collection('pecas');
  await colecao.deleteMany({});
  const agora = new Date();
  await colecao.insertMany(pecas.map((p) => ({ ...p, criadoEm: agora, atualizadoEm: agora })));
  console.log(`Seed concluído: ${pecas.length} peças inseridas.`);
  await mongoose.disconnect();
}

seed().catch((erro) => {
  console.error(erro);
  process.exit(1);
});
