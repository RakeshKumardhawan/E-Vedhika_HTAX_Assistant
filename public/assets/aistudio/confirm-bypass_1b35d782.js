(() => {
  'use strict';
  const origConfirm = window.confirm;
  window.confirm = function(message) {
    const msg = String(message ?? '');
    const active = document.documentElement?.getAttribute('data-ev-arrear-run') === '1';
    if (active && /delete|record|arrear|remove|confirm/i.test(msg)) {
      return true;
    }
    return typeof origConfirm === 'function' ? origConfirm.apply(this, arguments) : true;
  };
})();
