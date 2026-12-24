// Usage : npm run admin -- email@exemple.com [--remote]   (le compte doit déjà exister)
import {spawnSync} from "node:child_process";
const [email, ...rest] = process.argv.slice(2);
if(!/^[^\s@'"`$%&|<>^]+@[a-zA-Z0-9.-]+$/.test(email || "")){ console.error("Email manquant ou invalide."); process.exit(1); }
const sql = `UPDATE users SET role='admin' WHERE email='${email.toLowerCase()}' RETURNING role`;
const r = spawnSync(`wrangler d1 execute ker ${rest.includes("--remote") ? "--remote" : "--local"} --command "${sql}"`, {shell:true, stdio:"inherit"});
process.exit(r.status ?? 1);
