// SQLite storage: a unique vote and its counter increment commit together.
const { DatabaseSync } = require('node:sqlite');
const fs = require('node:fs');
const path = require('node:path');
const seed = require('./data/coffees.seed.json');
function createStore(file) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec(`PRAGMA busy_timeout=5000; PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON;
    CREATE TABLE IF NOT EXISTS coffees (id INTEGER PRIMARY KEY, name TEXT NOT NULL, origin TEXT NOT NULL, roast TEXT NOT NULL, notes TEXT NOT NULL, priceInr INTEGER NOT NULL, votes INTEGER NOT NULL CHECK(votes >= 0));
    CREATE TABLE IF NOT EXISTS ballots (coffeeId INTEGER NOT NULL REFERENCES coffees(id), voterId TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY(coffeeId,voterId));`);
  const insert = db.prepare('INSERT OR IGNORE INTO coffees VALUES (?,?,?,?,?,?,?)');
  db.exec('BEGIN IMMEDIATE');
  try { for (const c of seed) insert.run(c.id,c.name,c.origin,c.roast,c.notes,c.priceInr,c.votes); db.exec('COMMIT'); } catch (e) { db.exec('ROLLBACK'); throw e; }
  const list = db.prepare('SELECT c.*, EXISTS(SELECT 1 FROM ballots b WHERE b.coffeeId=c.id AND b.voterId=?) AS myVote FROM coffees c ORDER BY c.id');
  const get = db.prepare('SELECT id,votes FROM coffees WHERE id=?');
  const ballot = db.prepare('INSERT OR IGNORE INTO ballots VALUES (?,?,?)');
  const increment = db.prepare('UPDATE coffees SET votes=votes+1 WHERE id=?');
  const ranking = db.prepare('SELECT id,name,votes FROM coffees ORDER BY votes DESC,name COLLATE NOCASE ASC,id ASC LIMIT ?');
  return {
    all(voter) { return list.all(voter ?? '').map(c=>({...c,myVote:Boolean(c.myVote)})); },
    vote(id,voter) {
      db.exec('BEGIN IMMEDIATE');
      try {
        if (!get.get(id)) { db.exec('ROLLBACK'); return {status:404,body:{error:'Coffee not found.'}}; }
        if (!ballot.run(id,voter,new Date().toISOString()).changes) { db.exec('ROLLBACK'); return {status:409,body:{error:'You already voted for this coffee.'}}; }
        increment.run(id);
        const row=get.get(id);
        db.exec('COMMIT');
        return {status:200,body:{...row,myVote:true}};
      } catch(e) { db.exec('ROLLBACK'); throw e; }
    },
    leaderboard(limit) { let previous, rank; return ranking.all(limit).map((row,i)=>{ if(row.votes!==previous) rank=i+1; previous=row.votes; return {rank,...row}; }); },
    close(){db.close();}
  };
}
module.exports={createStore};
