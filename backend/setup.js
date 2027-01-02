// Prepares the database: tables, starter content, staff. Safe to run again.
//   npm run db:setup                 against DATABASE_URL
//   node backend/setup.js --vercel   as part of a Vercel build (production only)
require('dotenv').config({ quiet: true });

const db = require('./db');
const { storeImage, storeImages, isDataUrl } = require('./images');

async function inTransaction(work) {
  const client = await db.pool.connect();
  try {
    await client.query('BEGIN');
    await work(client);
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}

// Pictures used to be saved inside the posts themselves. Move any that still are.
async function moveImages() {
  let moved = 0;
  for (const table of ['topics', 'answers', 'answer_replies', 'chat_messages']) {
    const { rows } = await db.pool.query(`SELECT id FROM ${table} WHERE images LIKE '%data:image/%'`);
    for (const { id } of rows) {
      await inTransaction(async (client) => {
        const { rows: [row] } = await client.query(`SELECT images FROM ${table} WHERE id = $1 FOR UPDATE`, [id]);
        const images = JSON.parse(row.images);
        moved += images.filter((image) => isDataUrl(image.src)).length;
        await client.query(`UPDATE ${table} SET images = $2 WHERE id = $1`, [id, JSON.stringify(await storeImages(client, images))]);
      });
    }
  }

  for (const column of ['avatar_url', 'cover_url']) {
    const { rows } = await db.pool.query(`SELECT id FROM users WHERE ${column} LIKE 'data:image/%'`);
    for (const { id } of rows) {
      await inTransaction(async (client) => {
        const { rows: [row] } = await client.query(`SELECT ${column} AS src FROM users WHERE id = $1 FOR UPDATE`, [id]);
        if (!isDataUrl(row.src)) return;
        await client.query(`UPDATE users SET ${column} = $2 WHERE id = $1`, [id, await storeImage(client, row.src)]);
        moved += 1;
      });
    }
  }
  // Posts carry a copy of their author's picture; an empty one falls back to the profile.
  for (const table of ['topics', 'answers', 'answer_replies']) {
    await db.pool.query(`UPDATE ${table} SET avatar_url = '' WHERE avatar_url LIKE 'data:image/%'`);
  }
  return moved;
}

async function setup() {
  await db.initSchema();
  await db.seedDemo();
  const staff = await db.bootstrapConfiguredStaff();
  const moved = await moveImages();
  console.log(`✅ Database ready (${staff.admins} admin, ${staff.moderators} moderator, ${moved} images moved)`);
}

async function main() {
  if (process.argv.includes('--vercel')) {
    if (process.env.VERCEL_ENV !== 'production') return console.log('Database setup skipped: not a production build');
    const missing = ['DATABASE_URL', 'JWT_SECRET', 'FRONTEND_ORIGIN'].filter((name) => !process.env[name]);
    // Stops the release, so the site never goes live without its database.
    if (missing.length) throw new Error(`Add these variables in Vercel first: ${missing.join(', ')}`);
  }
  await setup();
}

module.exports = { setup };

if (require.main === module) {
  main()
    .catch((err) => { console.error('❌ Database setup failed:', err.message); process.exitCode = 1; })
    .finally(() => db.pool.end());
}
