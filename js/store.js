(function (ns) {
  'use strict';
  var data = ns.Data;

  function registerSuites(records) {
    records.forEach(function (row) {
      if (!row.suite || Object.prototype.hasOwnProperty.call(data.suites, row.suite)) return;
      var meta = (data.legacySuiteMetadata || {})[row.suite] || {
        label: row.suite, short: row.suite, hint: 'Local benchmark · higher is better'
      };
      Object.defineProperty(data.suites, row.suite, { value: meta, enumerable: true, configurable: true, writable: true });
    });
  }

  function migrateRecords(records) {
    var changed = false;
    var migrated = [];
    records.forEach(function (row, index) {
      if (row.suite || !row.scores || typeof row.scores !== 'object') {
        migrated.push(row);
        return;
      }
      changed = true;
      var suites = Object.keys(row.scores).filter(function (key) { return Number.isFinite(row.scores[key]); });
      if (!suites.length) suites = ['humaneval'];
      suites.forEach(function (suite) {
        var next = Object.assign({}, row, {
          id: String(row.id || 'legacy-' + index) + '--' + suite,
          suite: suite,
          score: Number.isFinite(row.scores[suite]) ? row.scores[suite] : null
        });
        delete next.scores;
        if (suites.length > 1) next.legacyMetrics = true;
        migrated.push(next);
      });
    });
    return { records: migrated, changed: changed };
  }

  ns.Store = {
    registerSuites: registerSuites,
    migrateRecords: migrateRecords,
    decode: function (document) {
      var rows = Array.isArray(document) ? document : document && document.records;
      if (!Array.isArray(rows) || (!Array.isArray(document) && document.version !== 1)) {
        throw new Error('Expected a version 1 benchmark document or a legacy array.');
      }
      if (!rows.every(function (row) {
        return row && typeof row === 'object' && typeof row.family === 'string' &&
          typeof row.model === 'string' && row.params && Number.isFinite(row.params.total) &&
          Number.isFinite(row.speed) && Number.isFinite(row.peakVram) &&
          (typeof row.suite === 'string' || (row.scores && typeof row.scores === 'object'));
      })) throw new Error('The file contains an invalid benchmark run.');
      var result = migrateRecords(rows);
      registerSuites(result.records);
      return { records: result.records, demo: Boolean(document.demo), migrated: result.changed };
    },
    loadPublished: async function () {
      if (window.location && window.location.protocol === 'file:') {
        if (!window.LocalBenchPublished) throw new Error('Local snapshot missing. Save the database in the editor.');
        return this.decode(window.LocalBenchPublished);
      }
      var response = await fetch('data/benchmarks.json', { cache: 'no-cache' });
      if (!response.ok) throw new Error('HTTP ' + response.status);
      return this.decode(await response.json());
    },
    getTheme: function () {
      try { return window.localStorage.getItem(data.themeKey) || 'light'; }
      catch (error) { return 'light'; }
    },
    setTheme: function (theme) {
      try { window.localStorage.setItem(data.themeKey, theme); }
      catch (error) { /* Theme remains usable for this session. */ }
    }
  };
})(window.LocalBench = window.LocalBench || {});
