  // == T32t == (main session, docs/steel/PARITY.md "T32t · Welded tee (32) in Shear tabs"; videos YQsLNA3kXNM (Tritio Darma), Jel5ROnXVHs (Gani sk))
  // v69's catalog lists Tekla's Welded tee (32) twice: T32 (End plates, fixed in v70: web/v70/t32.js) and T32t (Shear tabs: the ST family's
  // tab with a 12 mm 'TEE FLANGE' plate on the main part, `tee: 1`). Tekla has ONE component 32, so components saved after v70 ('t32: 1')
  // in T32t are built by T32's welded tee (the same generator, dialog and defaults); older models keep v69's tab.
  Object.assign(CONN.T32t.def, JSON.parse(JSON.stringify(CONN.T32.def)));
  Object.assign(CONN.T32t, { label: CONN.T32.label, tekla: CONN.T32.tekla });
  Object.defineProperty(TKD, 'T32t', { configurable: true, enumerable: true, get() { return TKD.T32; } });
  { const st32t = FAM.ST; FAM.ST = X => X.c && X.c.type === 'T32t' && X.c.q && +X.q.t32 === 1 && X.B && !X.B2
      ? FAM.EP(Object.assign({}, X, { c: Object.assign({}, X.c, { type: 'T32', q: Object.assign({}, X.c.q, { t32: 1 }) }) }))   // T32's welded tee
      : st32t(X); }
  { const own32t = stOwner; stOwner = function (c, name, ix) {   // the tee's assembly as T32's (EP family rule: with the secondary)
      if (c && c.type === 'T32t' && name === 'TEE' && +((c.q || {}).t32) === 1) return own32t(Object.assign({}, c, { type: 'T32' }), name, ix);
      return own32t(c, name, ix); }; }
