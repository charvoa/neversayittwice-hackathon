// Hook entry, started once per hook by bin/nsit-hook: checks the Node version, then runs the hook in the same
// process (the shim used to start Node a second time just for "node --version", session 22).
// Plain ES5 on purpose: an old Node must be able to parse this file to say it is too old.
'use strict';

function tooOld(v) {
  var m = /^v?(\d+)\./.exec(String(v));
  return !!m && parseInt(m[1], 10) < 18;
}

if (require.main === module) {
  if (tooOld(process.versions.node)) {
    // Only digits and dots, so the shim can put it inside its JSON as is.
    process.stdout.write(String(process.versions.node).replace(/[^0-9.]/g, ''));
    process.exitCode = 3;
  } else {
    require('./hook').main();
  }
}

module.exports = { tooOld: tooOld };
