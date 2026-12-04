export const DATABASE_NAME = 'meusdireitos.db';
const DATABASE_VERSION = 1;

const CATEGORIAS = [
  ['Trabalho', 'briefcase'],
  ['Consumidor', 'shopping-cart'],
  ['Saúde', 'heartbeat'],
  ['Moradia', 'home'],
  ['Educação', 'graduation-cap'],
  ['Segurança', 'shield'],
  ['Digital', 'lock'],
  ['Família', 'users'],
];

// [categoria, título, texto, artigo/lei]
const CURIOSIDADES = [
  ['Consumidor', 'Arrependimento na compra online',
    'Se você comprou pela internet ou por telefone, pode desistir da compra em até 7 dias, contados do recebimento do produto, sem precisar explicar o motivo.',
    'Art. 49, Código de Defesa do Consumidor'],
  ['Trabalho', 'Férias com acréscimo',
    'As férias anuais remuneradas devem ser pagas com, pelo menos, um terço a mais do que o salário normal.',
    'Art. 7º, XVII, Constituição Federal'],
  ['Saúde', 'Saúde é direito de todos',
    'A saúde é direito de todos e dever do Estado. O SUS é universal: o atendimento não depende de contribuição direta nem de plano de saúde.',
    'Art. 196, Constituição Federal'],
  ['Segurança', 'Prisão só com flagrante ou ordem judicial',
    'Ninguém pode ser preso, em regra, a não ser em flagrante delito ou por ordem escrita e fundamentada de uma autoridade judiciária.',
    'Art. 5º, LXI, Constituição Federal'],
  ['Digital', 'Seus dados pessoais são seus',
    'Pela LGPD, você pode pedir a uma empresa para confirmar se trata seus dados, acessar, corrigir e, em certos casos, eliminar essas informações.',
    'Lei nº 13.709/2018 (LGPD)'],
  ['Educação', 'Educação básica obrigatória e gratuita',
    'A educação básica é obrigatória e gratuita dos 4 aos 17 anos de idade, e o Estado tem o dever de garantir essa vaga.',
    'Art. 208, I, Constituição Federal'],
  ['Moradia', 'A casa é asilo inviolável',
    'Ninguém pode entrar na sua casa sem o seu consentimento, exceto em flagrante delito, desastre, para prestar socorro ou, durante o dia, com ordem judicial.',
    'Art. 5º, XI, Constituição Federal'],
  ['Família', 'Proteção contra violência doméstica',
    'A Lei Maria da Penha protege mulheres em situação de violência doméstica e familiar. O Ligue 180 atende gratuitamente, todos os dias.',
    'Lei nº 11.340/2006'],
];

export async function migrateDb(db) {
  // foreign keys valem por conexão, então ativamos sempre
  await db.execAsync('PRAGMA foreign_keys = ON;');

  const r = await db.getFirstAsync('PRAGMA user_version');
  const versaoAtual = r?.user_version ?? 0;
  if (versaoAtual >= DATABASE_VERSION) return;

  if (versaoAtual === 0) {
    await db.execAsync(`
      PRAGMA journal_mode = WAL;

      CREATE TABLE IF NOT EXISTS usuarios (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nome TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        senha TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS categorias (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nome TEXT NOT NULL UNIQUE,
        icone TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS casos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
        categoria_id INTEGER NOT NULL REFERENCES categorias(id),
        titulo TEXT NOT NULL,
        descricao TEXT NOT NULL,
        data_ocorrido TEXT,
        local TEXT,
        status TEXT NOT NULL DEFAULT 'Aberto',
        criado_em TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS curiosidades (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        categoria_id INTEGER NOT NULL REFERENCES categorias(id),
        titulo TEXT NOT NULL,
        texto TEXT NOT NULL,
        artigo_base TEXT
      );
    `);

    for (const [nome, icone] of CATEGORIAS) {
      await db.runAsync('INSERT INTO categorias (nome, icone) VALUES (?, ?)', nome, icone);
    }
    for (const [cat, titulo, texto, artigo] of CURIOSIDADES) {
      await db.runAsync(
        'INSERT INTO curiosidades (categoria_id, titulo, texto, artigo_base) VALUES ((SELECT id FROM categorias WHERE nome = ?), ?, ?, ?)',
        cat, titulo, texto, artigo
      );
    }
  }

  await db.execAsync(`PRAGMA user_version = ${DATABASE_VERSION}`);
}
