"use strict";
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");

// A stopped index rebuild can leave a large rollback journal on the data disk.
// Let SQLite check its own locks and recover before other stores allocate WAL
// shared memory. Never create a DB, unlink a journal, or run an index rebuild here.
function checkPendingHistoryIndex(root) {
  const base = path.resolve(root);
  const history = path.join(base, "history");
  const dir = path.join(history, "indexes");
  const file = path.join(dir, "observations.sqlite");
  const journal = file + "-journal";
  const free = () => {
    const s = fs.statfsSync(base);
    return Math.floor(s.bavail * s.bsize / 1048576);
  };
  const beforeMiB = free();
  for (const parent of [base, history, dir]) {
    const stat = fs.lstatSync(parent,{throwIfNoEntry:false});
    if (!stat?.isDirectory() || stat.isSymbolicLink()) return { state:"no_index_dir", beforeMiB };
  }
  const log = fs.lstatSync(journal,{throwIfNoEntry:false});
  if (!log) return { state:"no_journal", beforeMiB };
  const dbFile = fs.lstatSync(file,{throwIfNoEntry:false});
  if (![log,dbFile].every(s=>s?.isFile() && s.nlink===1 && s.size>512) ||
      ["-wal","-shm"].some(s=>fs.lstatSync(file+s,{throwIfNoEntry:false}))) {
    return { state:"skipped", beforeMiB };
  }
  const uri = pathToFileURL(file);
  uri.searchParams.set("mode","rw");
  const db = new (require("node:sqlite").DatabaseSync)(uri);
  try {
    db.exec("PRAGMA query_only=ON");
    db.prepare("PRAGMA schema_version").get();
  } finally { db.close(); }
  return { state:fs.existsSync(journal) ? "journal_present" : "journal_cleared",
    beforeMiB, afterMiB:free(), journalMiB:Math.floor(log.size/1048576) };
}
module.exports = { checkPendingHistoryIndex };
