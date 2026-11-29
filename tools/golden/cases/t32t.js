// Welded tee (32) in the Shear tabs catalog (T32t; Group 1, docs/steel/PARITY.md "T32t"): Tekla has ONE component 32, so T32t saved after
// v70 is built by T32's welded tee (web/v70/t32t.js -> web/v70/t32.js; app FamT32). Every T32 case (tools/golden/cases/t32.js: standard,
// odd, sloped, beam web, skew and the two video cases) is repeated here as T32t; its golden must equal the T32 one.
'use strict';
module.exports = require('./t32.js').map(c => Object.assign({}, c, {
  name: c.name.replace(/^t32_/, 't32t_'),
  description: 'As ' + c.name + ' (Welded tee (32)), placed from the Shear tabs catalog (T32t): ' + c.description,
  conns: c.conns.map(([k, p, q]) => [k === 'T32' ? 'T32t' : k, p, q]),
}));
