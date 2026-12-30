import { loadPyodide } from 'https://cdn.jsdelivr.net/pyodide/v314.0.8/full/pyodide.mjs';
let py;
const RUN = `
import io, contextlib, traceback, json
def _go(code, tests):
    ns, buf, res = {}, io.StringIO(), []
    with contextlib.redirect_stdout(buf):
        try:
            if _pd is not None: ns['pd'] = _pd
            exec(compile(code, 'your code', 'exec'), ns)
        except BaseException as e:
            tb = traceback.extract_tb(e.__traceback__)
            line = next((f.lineno for f in reversed(tb) if f.filename == 'your code'), getattr(e, 'lineno', None))
            return json.dumps({'error': f'{type(e).__name__}: {e}' + (f' (line {line})' if line else '')})
        for t in tests:
            try:
                ok = bool(eval(t, ns)); got = ''
                if not ok:
                    left = t.rsplit(' == ', 1)[0] if ' == ' in t else t.rsplit(' is ', 1)[0]
                    got = repr(eval(left, ns))[:300]
            except BaseException as e: ok, got = False, f'{type(e).__name__}: {e}'
            res.append({'t': t, 'ok': ok, 'got': got})
    return json.dumps({'tests': res, 'pass': all(r['ok'] for r in res), 'out': buf.getvalue()[:4000]})
`;
onmessage = async e => {
  const { code, tests, pd } = e.data;
  try {
    if (!py) { py = await loadPyodide(); py.runPython('_pd = None\n' + RUN); }
    if (pd || /\b(pandas|numpy)\b/.test(code)) { await py.loadPackage('pandas'); py.runPython('import pandas as _pd'); }
  } catch (x) { return postMessage({ error: "Python couldn't load. Check your internet connection and run it again." }); }
  postMessage({ ready: 1 });
  const go = py.globals.get('_go'), list = py.toPy(tests);
  postMessage(JSON.parse(go(code, list)));
};
