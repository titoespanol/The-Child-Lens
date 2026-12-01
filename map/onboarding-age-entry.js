'use strict';
// Older profile and authentication links now open the account drawer over the map.
(() => {
  const destination = new URL('./', window.location.href);
  destination.search = window.location.search;
  destination.searchParams.set('account', '1');
  destination.hash = window.location.hash;
  window.location.replace(destination.href);
})();
