
import postgres from 'postgres';

if (!process.env.DATABASE_URL) {
    throw new Error('Falta configurar DATABASE_URL en .env');
}

const sql = postgres(process.env.DATABASE_URL, {
    ssl: 'require',
    max: 5,
    prepare: false
});

export default sql;
