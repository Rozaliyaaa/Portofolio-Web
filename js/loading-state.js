(function () {
  "use strict";

  const pending = new Set();
  const listeners = new Set();

  function notify() {
    listeners.forEach(listener => listener());
  }

  window.portfolioLoading = {
    begin(scope) {
      const operation = { scope, started: performance.now() };
      pending.add(operation);
      notify();
      return () => {
        if (pending.delete(operation)) notify();
      };
    },

    since(target) {
      for (const { scope, started } of pending.values()) {
        if (!scope || (scope.isConnected && scope.contains(target))) return started;
      }
      return null;
    },

    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    }
  };

  if (document.readyState !== "complete") {
    const finish = window.portfolioLoading.begin();
    window.addEventListener("load", finish, { once: true });
  }
})();
