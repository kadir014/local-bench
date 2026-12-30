(function (ns) {
  'use strict';
  var data = ns.Data;
  var store = ns.Store;
  var ui = ns.UI;
  ui.editable = Boolean(ns.Editor);
  var state = {
    records: [],
    hardware: 'desktop4070',
    reasoning: 'off',
    suite: 'humaneval',
    sortKey: 'score',
    sortDirection: 'desc',
    search: '',
    filters: { family: '', paramsOp: 'any', paramsValue: '', contextOp: 'any', contextValue: '', layersOp: 'any', layersValue: '', quant: '', protocol: '' }
  };
  var lastSorted = [];

  function getVisibleRecords() {
    return ns.Runs.filter(state.records, state);
  }

  function activeFilterCount() {
    var f = state.filters;
    return [f.family, f.paramsOp !== 'any' && f.paramsValue ? f.paramsOp : '', f.contextOp !== 'any' && f.contextValue ? f.contextOp : '', f.layersOp !== 'any' && f.layersValue ? f.layersOp : '', f.quant, f.protocol].filter(Boolean).length;
  }

  function render() {
    var visible = getVisibleRecords();
    lastSorted = ui.render(visible, state);
    var total = state.reasoning === 'all' ? visible.length :
      ns.Runs.filter(state.records, Object.assign({}, state, { reasoning: 'all' })).length;
    document.getElementById('result-count').textContent = state.reasoning === 'all' ?
      String(visible.length) : visible.length + '/' + total;
    document.getElementById('legacy-notice').hidden = !visible.some(function (row) { return row.legacyMetrics; });
    var count = activeFilterCount();
    var badge = document.getElementById('filter-count');
    badge.textContent = String(count);
    badge.classList.toggle('has-filters', count > 0);
    document.getElementById('clear-filters').hidden = !(count || state.search);
    document.getElementById('reasoning-hint').textContent = state.reasoning === 'off' ? 'No thinking steps' : state.reasoning === 'on' ? 'Maximum effort when available' : 'Both run types';
  }

  function renderHardwareMenu() {
    var menu = document.getElementById('hardware-menu');
    menu.innerHTML = Object.keys(data.hardware).map(function (id) {
      var item = data.hardware[id];
      var selected = state.hardware === id;
      return '<button type="button" class="hardware-option' + (selected ? ' selected' : '') + '" role="option" aria-selected="' + selected + '" data-hardware="' + id + '"><span class="hardware-option-icon"><i data-lucide="cpu"></i></span><span class="hardware-option-copy"><strong>' + ui.escapeHTML(item.name) + '</strong><span class="hardware-specs">' + ui.hardwareSpecs(item) + '</span></span>' + (selected ? '<i class="option-check" data-lucide="check"></i>' : '') + '</button>';
    }).join('');
    if (window.lucide && typeof window.lucide.createIcons === 'function') window.lucide.createIcons();
  }

  function populateControls() {
    var suite = document.getElementById('suite-select');
    suite.innerHTML = Object.keys(data.suites).map(function (key) { return '<option value="' + key + '">' + ui.escapeHTML(data.suites[key].label) + '</option>'; }).join('');
    suite.value = state.suite;
    renderHardwareMenu();
    syncHardware();
    syncReasoning();
    populateFilters();
  }

  function syncHardware() {
    var hardware = data.hardware[state.hardware];
    document.getElementById('hardware-name').textContent = hardware ? hardware.name : 'Select hardware';
    document.getElementById('hardware-specs').innerHTML = ui.hardwareSpecs(hardware);
    var button = document.getElementById('hardware-select');
    button.setAttribute('aria-expanded', String(!document.getElementById('hardware-menu').hidden));
  }

  function syncReasoning() {
    var icon = document.getElementById('reasoning-icon');
    var icons = { off: 'lightbulb-off', on: 'lightbulb', all: 'blend' };
    if (icon.dataset.mode !== state.reasoning) {
      icon.dataset.mode = state.reasoning;
      icon.innerHTML = '<i data-lucide="' + icons[state.reasoning] + '"></i>';
      if (window.lucide && typeof window.lucide.createIcons === 'function') window.lucide.createIcons();
    }
    document.querySelectorAll('#reasoning-control button').forEach(function (button) {
      var active = button.getAttribute('data-value') === state.reasoning;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
  }

  function syncFamilyFilter() {
    var button = document.getElementById('filter-family-button');
    var menu = document.getElementById('filter-family-menu');
    document.getElementById('filter-family-label').textContent = state.filters.family || 'Any family';
    button.setAttribute('aria-expanded', String(!menu.hidden));
  }

  function renderFamilyFilterMenu() {
    var menu = document.getElementById('filter-family-menu');
    var families = Array.from(new Set(state.records.map(function (row) { return row.family; }))).sort();
    var options = [{ value: '', label: 'Any family' }].concat(families.map(function (family) { return { value: family, label: family }; }));
    var dark = document.documentElement.dataset.theme === 'dark';
    menu.innerHTML = options.map(function (option) {
      var selected = state.filters.family === option.value;
      var family = data.families[option.value];
      var mark = option.value ? '<span class="filter-family-mark"><span>' + ui.escapeHTML(option.label.charAt(0)) + '</span>' + (family ? '<img src="https://unpkg.com/@lobehub/icons-static-png@latest/' + (dark ? 'dark' : 'light') + '/' + family.key + '.png" alt="" loading="lazy">' : '') + '</span>' : '<span class="filter-family-mark any-family-mark">∗</span>';
      return '<button type="button" class="filter-family-option' + (selected ? ' selected' : '') + '" role="option" aria-selected="' + selected + '" data-family="' + ui.escapeHTML(option.value) + '">' + mark + '<span>' + ui.escapeHTML(option.label) + '</span>' + (selected ? '<i data-lucide="check"></i>' : '') + '</button>';
    }).join('');
    menu.querySelectorAll('img').forEach(function (image) { image.onerror = function () { image.hidden = true; }; });
    syncFamilyFilter();
    if (window.lucide && typeof window.lucide.createIcons === 'function') window.lucide.createIcons();
  }

  function uniqueNumbers(field) {
    var seen = {};
    state.records.forEach(function (row) {
      var value = field(row);
      seen[value] = true;
    });
    return Object.keys(seen).map(Number).sort(function (a, b) { return a - b; });
  }

  function setOptions(select, values, labeler, placeholder) {
    var previous = select.value;
    select.innerHTML = '<option value="">' + placeholder + '</option>' + values.map(function (value) {
        return '<option value="' + ui.escapeHTML(value) + '">' + ui.escapeHTML(labeler(value)) + '</option>';
    }).join('');
    if (values.map(String).indexOf(previous) !== -1) select.value = previous;
  }

  function setDatalist(list, values, labeler) {
    list.innerHTML = values.map(function (value) {
      return '<option value="' + ui.escapeHTML(value) + '" label="' + ui.escapeHTML(labeler(value)) + '"></option>';
    }).join('');
  }

  function populateFilters() {
    var quants = Array.from(new Set(state.records.map(function (row) { return row.quant; }))).sort();
    var params = uniqueNumbers(function (row) { return row.params.total; });
    var contexts = uniqueNumbers(function (row) { return row.context; });
    var layers = uniqueNumbers(function (row) { return row.gpuLayers; });
    renderFamilyFilterMenu();
    setOptions(document.getElementById('filter-quant'), quants, function (v) { return v; }, 'Any quant');
    setDatalist(document.getElementById('parameter-values'), params, function (v) { return v + 'B'; });
    setOptions(document.getElementById('filter-context-value'), contexts, function (v) { return v >= 1024 ? (v / 1024) + 'k tokens' : v + ' tokens'; }, 'Choose context');
    setOptions(document.getElementById('filter-layers-value'), layers, function (v) { return v + ' layers'; }, 'Choose layers');
    var protocols = Array.from(new Set(data.protocolVersions.concat(state.records.map(function (row) { return row.protocol; })))).filter(Boolean).sort();
    setOptions(document.getElementById('filter-protocol'), protocols, function (v) { return v; }, 'Any protocol');
  }

  function resetFilters() {
    state.search = '';
    state.filters = { family: '', paramsOp: 'any', paramsValue: '', contextOp: 'any', contextValue: '', layersOp: 'any', layersValue: '', quant: '', protocol: '' };
    document.getElementById('search-input').value = '';
    ['filter-params-value', 'filter-context-value', 'filter-layers-value', 'filter-quant', 'filter-protocol'].forEach(function (id) { document.getElementById(id).value = ''; });
    ['filter-params-op', 'filter-context-op', 'filter-layers-op'].forEach(function (id) { document.getElementById(id).value = 'any'; });
    document.getElementById('filter-family-menu').hidden = true;
    renderFamilyFilterMenu();
    render();
  }

  function updateStateFromFilters() {
    state.filters = {
      family: state.filters.family,
      paramsOp: document.getElementById('filter-params-op').value,
      paramsValue: document.getElementById('filter-params-value').value,
      contextOp: document.getElementById('filter-context-op').value,
      contextValue: document.getElementById('filter-context-value').value,
      layersOp: document.getElementById('filter-layers-op').value,
      layersValue: document.getElementById('filter-layers-value').value,
      quant: document.getElementById('filter-quant').value,
      protocol: document.getElementById('filter-protocol').value
    };
    render();
  }

  function downloadCSV() {
    var headers = ['Family', 'Model', 'Total parameters (B)', 'Active parameters (B)', 'Quant', 'Context tokens', 'GPU layers', 'Total layers', data.suites[state.suite].label + ' score (%)', 'LLM time (seconds)', 'Average speed (tokens/s)', 'Peak VRAM (GB)', 'Protocol', 'Hardware', 'Reasoning / effort'];
    var lines = [headers].concat(lastSorted.map(function (row) {
      return [row.family, row.model, row.params.total, row.params.active, row.quant, row.context, row.gpuLayers, row.totalLayers, row.score, row.llmTime, row.speed, row.peakVram, row.protocol, data.hardware[row.hardware] ? data.hardware[row.hardware].name : row.hardware, row.reasoning ? 'On' + (row.effort && row.effort !== '—' ? ' · ' + row.effort : '') : 'Off'];
    }));
    var csv = lines.map(function (line) { return line.map(function (value) { return '"' + String(value == null ? '' : value).replace(/"/g, '""') + '"'; }).join(','); }).join('\r\n');
    var link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }));
    link.download = 'local-bench-' + state.suite + '.csv';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(function () { URL.revokeObjectURL(link.href); }, 1000);
  }

  function attachEvents() {
    document.getElementById('suite-select').addEventListener('change', function (event) { state.suite = event.target.value; render(); });
    document.getElementById('suite-info').addEventListener('click', function () { ui.showSuiteInfo(state.suite); });
    document.querySelectorAll('#reasoning-control button').forEach(function (button) {
      button.addEventListener('click', function () { state.reasoning = button.getAttribute('data-value'); syncReasoning(); render(); });
    });
    var hardwareButton = document.getElementById('hardware-select');
    var hardwareMenu = document.getElementById('hardware-menu');
    hardwareButton.addEventListener('click', function () {
      hardwareMenu.hidden = !hardwareMenu.hidden;
      syncHardware();
      if (!hardwareMenu.hidden) hardwareMenu.querySelector('[aria-selected="true"]')?.focus();
    });
    hardwareMenu.addEventListener('click', function (event) {
      var option = event.target.closest('[data-hardware]');
      if (!option) return;
      state.hardware = option.getAttribute('data-hardware');
      hardwareMenu.hidden = true;
      renderHardwareMenu();
      syncHardware();
      render();
      hardwareButton.focus();
    });
    document.addEventListener('click', function (event) {
      if (!event.target.closest('.hardware-control')) {
        hardwareMenu.hidden = true;
        syncHardware();
      }
      if (!event.target.closest('.filter-family-select')) {
        document.getElementById('filter-family-menu').hidden = true;
        syncFamilyFilter();
      }
    });
    document.getElementById('search-input').addEventListener('input', function (event) { state.search = event.target.value; render(); });
    document.getElementById('filter-toggle').addEventListener('click', function () {
      var panel = document.getElementById('filters-panel');
      panel.hidden = !panel.hidden;
      document.getElementById('filter-toggle').setAttribute('aria-expanded', String(!panel.hidden));
    });
    document.getElementById('filter-family-button').addEventListener('click', function () {
      var menu = document.getElementById('filter-family-menu');
      menu.hidden = !menu.hidden;
      syncFamilyFilter();
      if (!menu.hidden) {
        var selected = menu.querySelector('[aria-selected="true"]');
        (selected || menu.querySelector('[role="option"]'))?.focus();
      }
    });
    document.getElementById('filter-family-menu').addEventListener('click', function (event) {
      var option = event.target.closest('[data-family]');
      if (!option) return;
      state.filters.family = option.getAttribute('data-family');
      document.getElementById('filter-family-menu').hidden = true;
      syncFamilyFilter();
      renderFamilyFilterMenu();
      render();
      document.getElementById('filter-family-button').focus();
    });
    ['filter-params-op', 'filter-params-value', 'filter-context-op', 'filter-context-value', 'filter-layers-op', 'filter-layers-value', 'filter-quant', 'filter-protocol'].forEach(function (id) {
      document.getElementById(id).addEventListener('change', updateStateFromFilters);
    });
    document.getElementById('filter-reset').addEventListener('click', resetFilters);
    document.getElementById('clear-filters').addEventListener('click', resetFilters);
    document.getElementById('empty-reset').addEventListener('click', resetFilters);
    document.getElementById('export-button').addEventListener('click', downloadCSV);
    document.getElementById('table-head-row').addEventListener('click', function (event) {
      var info = event.target.closest('[data-info]');
      if (info) { ui.showInfo(info.getAttribute('data-info')); return; }
      var sort = event.target.closest('[data-sort]');
      if (!sort) return;
      var key = sort.getAttribute('data-sort');
      if (state.sortKey === key) state.sortDirection = state.sortDirection === 'asc' ? 'desc' : 'asc';
      else { state.sortKey = key; state.sortDirection = key === 'score' ? 'desc' : 'asc'; }
      render();
    });
    document.addEventListener('click', function (event) {
      var info = event.target.closest('[data-info]');
      if (info && !info.closest('#table-head-row')) ui.showInfo(info.getAttribute('data-info'));
    });
    document.getElementById('modal-backdrop').addEventListener('click', function (event) {
      if (event.target.id === 'modal-backdrop' || event.target.closest('.modal-close') || event.target.closest('[data-close-modal]')) ui.closeModal();
    });
    document.getElementById('theme-toggle').addEventListener('click', function () {
      var next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      store.setTheme(next);
      ui.setTheme(next);
      renderFamilyFilterMenu();
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        if (!document.getElementById('modal-backdrop').hidden) ui.closeModal();
        if (!hardwareMenu.hidden) { hardwareMenu.hidden = true; syncHardware(); }
        if (!document.getElementById('filter-family-menu').hidden) { document.getElementById('filter-family-menu').hidden = true; syncFamilyFilter(); }
      }
      if (event.key === '/' && !/input|textarea|select/i.test(document.activeElement.tagName) && document.getElementById('modal-backdrop').hidden) {
        event.preventDefault();
        document.getElementById('search-input').focus();
      }
    });
  }

  function replaceRecords(records) {
    state.records = records;
    store.registerSuites(records);
    populateControls();
    if (!data.suites[state.suite]) state.suite = Object.keys(data.suites)[0];
    document.getElementById('suite-select').value = state.suite;
    resetFilters();
  }
  document.documentElement.dataset.theme = store.getTheme();
  populateControls();
  attachEvents();
  ui.setTheme(store.getTheme());
  if (ns.Editor) {
    ns.Editor.attach({ state: state, render: render, populateFilters: populateFilters,
      renderHardwareMenu: renderHardwareMenu, syncHardware: syncHardware,
      syncReasoning: syncReasoning, resetFilters: resetFilters, replaceRecords: replaceRecords });
    render();
  } else {
    store.loadPublished().then(function (result) {
      document.getElementById('demo-notice').hidden = !result.demo;
      replaceRecords(result.records);
    }).catch(function (error) {
      document.getElementById('load-error').hidden = false;
      document.getElementById('load-error').textContent = 'Could not load published benchmarks: ' + error.message;
      render();
    });
  }
})(window.LocalBench = window.LocalBench || {});
