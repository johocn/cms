const { Client } = require('pg');

const client = new Client({
  host: 'localhost',
  port: 5432,
  database: 'strapi_new',
  user: 'postgres',
  password: 'admin'
});

async function run() {
  await client.connect();
  
  const result = await client.query(`
    SELECT table_name, column_name 
    FROM information_schema.columns 
    WHERE column_name = 'level' AND table_schema = 'public'
  `);
  console.log('public schema 中包含 level 字段的表:', result.rows);
  
  if (result.rows.length > 0) {
    for (const row of result.rows) {
      console.log(`\n表 ${row.table_name} 的所有字段:`);
      const columnsResult = await client.query(
        "SELECT column_name FROM information_schema.columns WHERE table_name = $1",
        [row.table_name]
      );
      console.log(columnsResult.rows.map(r => r.column_name));
    }
  }
  
  await client.end();
}

run().catch(err => {
  console.error(err);
  client.end();
});