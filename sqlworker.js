importScripts('sql-wasm.js');
let lib;
const fmt = v => v === null ? '~null' : typeof v === 'number' ? String(Math.round(v * 100) / 100) : String(v);
onmessage = async e => {
  const { seed, sql, sol, ord } = e.data;
  try { lib = lib || await initSqlJs({ locateFile: f => f }); }
  catch (x) { return postMessage({ error: "The database couldn't load. Refresh the page and try again." }); }
  postMessage({ ready: 1 });
  const db = new lib.Database();
  try {
    db.run(seed);
    const want = db.exec(sol)[0] || { columns: [], values: [] };
    const all = db.exec(sql), res = all[all.length - 1] || { columns: [], values: [] };
    const key = r => r.map(fmt).join('\u0001'), A = res.values.map(key), B = want.values.map(key);
    const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]), so = a => [...a].sort();
    let pass = false, msg;
    if (res.columns.length !== want.columns.length && res.columns.length) msg = `Columns: you returned ${res.columns.length}, the question asks for ${want.columns.length}.`;
    else if (A.length !== B.length) msg = `Rows: you got ${A.length}, the expected answer has ${B.length}.`;
    else if (same(so(A), so(B))) { if (ord && !same(A, B)) msg = 'Right rows, wrong order.'; else { pass = true; msg = 'Correct. Window lit.'; } }
    else msg = 'Right number of rows, but some values differ. Check the logic, the rounding and the column order.';
    postMessage({ pass, msg, res });
  } catch (x) { postMessage({ error: x.message }); }
  db.close();
};
