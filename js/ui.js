(function (ns) {
  'use strict';
  var data = ns.Data;
  var UI = {
    editable: false,
    columns: [
      { key: 'family', label: 'Family' }, { key: 'model', label: 'Model' }, { key: 'params', label: 'Params' },
      { key: 'quant', label: 'Quant' }, { key: 'context', label: 'Context' }, { key: 'gpuLayers', label: 'GPU layers' },
      { key: 'score', label: 'Score' }, { key: 'llmTime', label: 'LLM time' }, { key: 'speed', label: 'Speed' },
      { key: 'peakVram', label: 'Peak VRAM' }, { key: 'protocol', label: 'Protocol' }, { key: 'actions', label: 'Actions' }
    ],
    escapeHTML: function (value) {
      return String(value == null ? '' : value).replace(/[&<>"']/g, function (char) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char];
      });
    },
    hardwareSpecs: function (hardware) {
      if (!hardware) return '';
      var escape = this.escapeHTML;
      function badge(label, value) {
        return '<span class="hardware-spec-badge"><b>' + label + '</b> ' + escape(value) + '</span>';
      }
      function pair(firstLabel, firstValue, secondLabel, secondValue) {
        return '<span class="hardware-spec-pair">' + badge(firstLabel, firstValue) +
          '<span class="hardware-spec-arrow" aria-hidden="true">→</span>' + badge(secondLabel, secondValue) + '</span>';
      }
      return pair('GPU', hardware.gpu, 'VRAM', hardware.vram) + pair('CPU', hardware.cpu, 'RAM', hardware.ram);
    },
    formatParams: function (params) {
      var total = this.formatDecimal(params.total) + 'B';
      return params.moe ? total + '<small>' + this.formatDecimal(params.active) + 'B active</small>' : total;
    },
    formatDecimal: function (value) {
      var number = Number(value);
      if (!Number.isFinite(number)) return '—';
      return number.toFixed(1).replace(/\.0$/, '');
    },
    formatContext: function (value) {
      var number = Number(value);
      if (!Number.isFinite(number)) return '—';
      return number >= 1024 ? this.formatDecimal(number / 1024) + 'k' : this.formatDecimal(number);
    },
    formatDuration: function (seconds) {
      var total = Math.max(0, Math.round(Number(seconds) || 0));
      var hours = Math.floor(total / 3600);
      var minutes = Math.floor((total % 3600) / 60);
      var remaining = total % 60;
      var pad = function (value) { return String(value).padStart(2, '0'); };
      return '<span class="duration-display" aria-label="' + hours + ' hours, ' + minutes + ' minutes, ' + remaining + ' seconds"><span class="time-unit">' + pad(hours) + '</span><b>:</b><span class="time-unit">' + pad(minutes) + '</span><b>:</b><span class="time-unit">' + pad(remaining) + '</span></span>';
    },
    modelTreeUrl: function (row) {
      if (!row.hfRepo) return '';
      var repoPath = row.hfRepo.split('/').map(encodeURIComponent).join('/');
      var revision = encodeURIComponent(row.hfRevision || 'main');
      return 'https://huggingface.co/' + repoPath + '/tree/' + revision;
    },
    sortValue: function (row, key, suite) {
      if (key === 'score') return row.score;
      if (key === 'params') return row.params.total;
      if (key === 'gpuLayers') return row.gpuLayers / row.totalLayers;
      if (key === 'family' || key === 'model' || key === 'quant' || key === 'protocol') return String(row[key]).toLowerCase();
      if (key === 'context') return row.context;
      if (key === 'llmTime') return row.llmTime;
      if (key === 'speed') return row.speed;
      if (key === 'peakVram') return row.peakVram;
      return 0;
    },
    render: function (records, state) {
      var suite = state.suite;
      var suiteMeta = data.suites[suite];
      var sorted = records.slice().sort(function (a, b) {
        var av = UI.sortValue(a, state.sortKey, suite);
        var bv = UI.sortValue(b, state.sortKey, suite);
        if (state.sortKey === 'score') {
          var aMissing = !Number.isFinite(av);
          var bMissing = !Number.isFinite(bv);
          if (aMissing || bMissing) return aMissing === bMissing ? 0 : (aMissing ? 1 : -1);
        }
        var result = typeof av === 'string' ? av.localeCompare(bv) : av - bv;
        return state.sortDirection === 'asc' ? result : -result;
      });
      var head = document.getElementById('table-head-row');
      head.innerHTML = this.columns.filter(function (column) {
        return column.key !== 'actions' || UI.editable;
      }).map(function (column) {
        if (column.key === 'actions') return '<th scope="col" class="actions-heading">Actions</th>';
        var ariaSort = state.sortKey === column.key ? (state.sortDirection === 'asc' ? 'ascending' : 'descending') : 'none';
        var arrow = state.sortKey === column.key ? (state.sortDirection === 'asc' ? '↑' : '↓') : '';
        return '<th scope="col" aria-sort="' + ariaSort + '"><div class="th-inner"><button type="button" class="sort-button" data-sort="' + column.key + '" title="Sort by ' + column.label + '">' + column.label + '<span class="sort-arrow">' + arrow + '</span></button><button class="column-info" type="button" data-info="' + column.key + '" aria-label="About ' + column.label + '" title="About ' + column.label + '"><i data-lucide="circle-help"></i></button></div></th>';
      }).join('');
      document.getElementById('table-body').innerHTML = sorted.map(function (row, index) { return UI.renderRow(row, index, suite); }).join('');
      document.getElementById('empty-state').hidden = sorted.length !== 0;
      document.querySelector('.leaderboard-table').hidden = sorted.length === 0;
      document.getElementById('heading-count').textContent = '(' + sorted.length + ')';
      document.getElementById('suite-hint').textContent = suiteMeta.hint;
      document.getElementById('chart-caption').textContent = suiteMeta.short + ' · ' + (state.reasoning === 'all' ? 'ALL' : 'REASONING ' + state.reasoning.toUpperCase());
      document.getElementById('sort-label').textContent = 'Sorted by ' + (this.columns.find(function (item) { return item.key === state.sortKey; }).label.toLowerCase()) + ' ' + (state.sortDirection === 'asc' ? '↑' : '↓');
      this.renderOverview(sorted, state, suiteMeta);
      this.renderFamilyLogos(document.getElementById('table-body'));
      if (window.lucide && typeof window.lucide.createIcons === 'function') window.lucide.createIcons();
      return sorted;
    },
    renderRow: function (row, index, suite) {
      var scoreValue = row.score;
      var hasScore = Number.isFinite(scoreValue);
      var score = hasScore ? scoreValue : 0;
      var percent = Math.round((row.gpuLayers / row.totalLayers) * 100);
      var scoreHue = Math.round(Math.max(0, Math.min(score, 100)) * 1.2);
      var modelUrl = this.modelTreeUrl(row);
      var effort = row.reasoning && typeof row.effort === 'string' && row.effort.trim() !== '—' ? row.effort.trim() : '';
      var reasoningDetail = row.reasoning ? '<small><span class="reasoning-mini" aria-label="Reasoning enabled" title="Reasoning enabled">R</span>' + (effort ? '<span class="reasoning-effort">' + this.escapeHTML(effort) + '</span>' : '') + '</small>' : '<small>standard run</small>';
      var scoreCell = hasScore ? '<strong>' + this.formatDecimal(score) + '<small>%</small></strong><span class="score-meter"><i style="width:' + score + '%;--score-hue:' + scoreHue + '"></i></span>' : '<strong class="score-missing" aria-label="Not scored">—</strong>';
      return '<tr data-row-id="' + this.escapeHTML(row.id) + '">' +
        '<td><div class="family-cell"><span class="family-logo" data-family="' + this.escapeHTML(row.family) + '"><span>' + this.escapeHTML(row.family.charAt(0)) + '</span><img alt="" loading="lazy"></span><span>' + this.escapeHTML(row.family) + '</span></div></td>' +
        '<td class="model-cell"><div class="model-heading"><strong>' + this.escapeHTML(row.model) + '</strong>' + (modelUrl ? '<a class="model-link" href="' + this.escapeHTML(modelUrl) + '" target="_blank" rel="noopener noreferrer" aria-label="Open ' + this.escapeHTML(row.model) + ' Hugging Face tree at ' + this.escapeHTML(row.hfRevision || 'main') + '" title="Open Hugging Face model tree at this revision"><i data-lucide="external-link"></i></a>' : '') + '</div>' + reasoningDetail + '</td>' +
        '<td class="numeric-cell params-cell"><strong>' + this.formatDecimal(row.params.total) + 'B</strong>' + (row.params.moe ? '<small>' + this.formatDecimal(row.params.active) + 'B active</small>' : '') + '</td>' +
        '<td><span class="quant-pill">' + this.escapeHTML(row.quant) + '</span></td>' +
        '<td class="numeric-cell">' + this.formatContext(row.context) + '<small>tokens</small></td>' +
        '<td class="layers-cell"><strong>' + row.gpuLayers + '<span>/' + row.totalLayers + '</span></strong><span class="layer-meter"><i style="width:' + percent + '%"></i></span><small>' + percent + '% on GPU</small></td>' +
        '<td class="score-cell">' + scoreCell + '</td>' +
        '<td class="time-cell">' + this.formatDuration(row.llmTime) + '<small>hh : mm : ss</small></td>' +
        '<td class="numeric-cell speed-cell"><strong>' + row.speed.toFixed(1) + '</strong><small>tok/s</small></td>' +
        '<td class="numeric-cell">' + row.peakVram.toFixed(1) + '<small>GB</small></td>' +
        '<td class="protocol-cell"><span class="protocol-pill">' + this.escapeHTML(row.protocol) + '</span></td>' +
        (this.editable && this.rowActions ? this.rowActions(row) : '') +
        '</tr>';
    },
    renderFamilyLogos: function (container) {
      var isDark = document.documentElement.dataset.theme === 'dark';
      container.querySelectorAll('.family-logo').forEach(function (node) {
        var family = node.getAttribute('data-family');
        var meta = data.families[family];
        var img = node.querySelector('img');
        if (!img) return;
        if (!meta) { img.hidden = true; return; }
        img.src = 'https://unpkg.com/@lobehub/icons-static-png@latest/' + (isDark ? 'dark' : 'light') + '/' + meta.key + '.png';
        img.alt = family + ' logo';
        img.onerror = function () { img.hidden = true; };
        img.onload = function () { img.hidden = false; node.classList.add('has-logo'); };
      });
    },
    renderOverview: function (sorted, state, suiteMeta) {
      var scored = sorted.filter(function (row) { return Number.isFinite(row.score); });
      var ranked = scored.slice().sort(function (a, b) { return b.score - a.score; });
      var top = ranked[0];
      var topBox = document.getElementById('top-performer');
      if (!top) {
        topBox.innerHTML = '<div class="overview-empty">No scored run in this view</div>';
      } else {
        var lead = ranked.length > 1 ? Math.max(0, top.score - ranked[1].score) : null;
        var modelUrl = this.modelTreeUrl(top);
        var activeParams = top.params.moe && Number.isFinite(top.params.active) ?
          ' · ' + this.formatDecimal(top.params.active) + 'B active' : '';
        topBox.innerHTML = '<div class="top-score-summary"><div class="top-score-number"><span class="top-score-value">' +
          this.formatDecimal(top.score) + '</span><small>%</small></div><div class="top-score-model">' +
          '<div class="top-score-model-heading"><strong>' + this.escapeHTML(top.model) + '</strong>' +
          (modelUrl ? '<a class="model-link" href="' + this.escapeHTML(modelUrl) + '" target="_blank" rel="noopener noreferrer" aria-label="Open ' +
            this.escapeHTML(top.model) + ' Hugging Face tree" title="Open model tree"><i data-lucide="external-link"></i></a>' : '') +
          '</div><div class="top-score-details"><span class="top-score-meta">' + this.escapeHTML(top.family) + ' · ' +
          this.formatDecimal(top.params.total) + 'B' + activeParams + '</span>' +
          (top.quant ? '<span class="quant-pill">' + this.escapeHTML(top.quant) + '</span>' : '') + '</div></div></div>' +
          '<div class="top-score-metrics"><div class="top-score-metric"><span>Speed</span><strong>' +
          (Number.isFinite(top.speed) ? top.speed.toFixed(1) : '—') + ' <small>tok/s</small></strong></div>' +
          (lead !== null ? '<div class="top-score-metric" title="Score difference from the second-highest scored run"><span>Lead</span><strong>' +
            (lead > 0 ? '+' : '') + Number(lead.toFixed(2)) + ' <small>pp</small></strong></div>' : '') + '</div>';
      }
      var chartData = ranked.slice(0, 5);
      document.getElementById('score-chart').innerHTML = chartData.length ? chartData.map(function (row, index) {
        var score = row.score;
        var hue = Math.round(Math.max(0, Math.min(score, 100)) * 1.2);
        var params = UI.formatDecimal(row.params.total) + 'B';
        var effort = row.reasoning && row.effort && row.effort !== '—' ? ' · ' + row.effort : '';
        var description = row.model + ' · ' + params + ' · reasoning ' + (row.reasoning ? 'enabled' + effort : 'off');
        return '<div class="chart-row"><span class="chart-rank">0' + (index + 1) + '</span><span class="chart-name" title="' + UI.escapeHTML(description) + '"><span class="chart-model-label">' + UI.escapeHTML(row.model) + '</span>' + (row.reasoning ? '<span class="reasoning-mini chart-reasoning-mini" aria-label="Reasoning enabled" title="Reasoning enabled">R</span>' : '') + '<span class="chart-param-badge" title="' + UI.escapeHTML(params + ' parameters') + '">' + UI.escapeHTML(params) + '</span></span><span class="chart-bar-track"><i style="width:' + score + '%;--score-hue:' + hue + '"></i></span><strong>' + UI.formatDecimal(score) + '</strong></div>';
      }).join('') : '<div class="overview-empty">No scored benchmarks in this view.</div>';
    },
    showInfo: function (key) {
      var info = data.columnInfo[key];
      if (!info) return;
      document.getElementById('modal-kicker').textContent = 'COLUMN NOTES / ' + key.toUpperCase();
      document.getElementById('modal-content').innerHTML = '<h2 id="modal-title">' + this.escapeHTML(info.title) + '</h2><p class="modal-description">' + this.escapeHTML(info.description) + '</p><div class="modal-callout"><span class="eyebrow-small">WHAT IT CHANGES</span><p>' + this.escapeHTML(info.affects) + '</p></div>';
      this.openModal();
    },
    showSuiteInfo: function (key) {
      var suite = data.suites[key];
      if (!suite) return;
      var source = null;
      if (typeof suite.url === 'string' && suite.url.trim()) {
        try {
          var parsed = new URL(suite.url.trim());
          if (parsed.protocol === 'https:' || parsed.protocol === 'http:') source = parsed;
        } catch (error) { /* A missing or invalid URL has no source link. */ }
      }
      var sourceContent = '<p>No public link provided.</p>';
      if (source) {
        var host = source.hostname.toLowerCase().replace(/^www\./, '');
        var icon = '<i data-lucide="external-link" aria-hidden="true"></i>';
        if (host === 'github.com') {
          icon = '<svg class="source-brand-icon" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.65 7.65 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8Z"/></svg>';
        } else if (host === 'huggingface.co' || host === 'hf.co') {
          icon = '<span class="source-brand-icon huggingface-icon" aria-hidden="true">🤗</span>';
        }
        sourceContent = '<a class="suite-source-link" href="' + this.escapeHTML(source.href) + '" target="_blank" rel="noopener noreferrer">' +
          icon + '<span>' + this.escapeHTML(suite.url.trim()) + '</span></a>';
      }
      document.getElementById('modal-kicker').textContent = 'SCORING SUITE';
      document.getElementById('modal-content').innerHTML = '<h2 id="modal-title">' + this.escapeHTML(suite.label) +
        '</h2><p class="modal-description">' + this.escapeHTML(suite.desc || suite.hint || 'No description available for this suite.') +
        '</p><div class="modal-callout suite-source"><span class="eyebrow-small">SOURCE</span>' + sourceContent + '</div>';
      this.openModal();
      if (window.lucide && typeof window.lucide.createIcons === 'function') window.lucide.createIcons();
    },
    openModal: function (wide) {
      var backdrop = document.getElementById('modal-backdrop');
      backdrop.querySelector('.modal-card').classList.toggle('modal-wide', Boolean(wide));
      backdrop.hidden = false;
      document.body.classList.add('modal-open');
      var close = backdrop.querySelector('.modal-close');
      if (close) close.focus();
    },
    closeModal: function () {
      document.getElementById('modal-backdrop').hidden = true;
      document.getElementById('modal-backdrop').querySelector('.modal-card').classList.remove('modal-wide');
      document.body.classList.remove('modal-open');
    },
    setTheme: function (theme) {
      document.documentElement.dataset.theme = theme;
      var toggle = document.getElementById('theme-toggle');
      toggle.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
      toggle.title = theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';
      toggle.innerHTML = '<i data-lucide="' + (theme === 'dark' ? 'sun' : 'moon') + '"></i>';
      this.renderFamilyLogos(document.getElementById('table-body'));
      if (window.lucide && typeof window.lucide.createIcons === 'function') window.lucide.createIcons();
    }
  };
  ns.UI = UI;
})(window.LocalBench = window.LocalBench || {});
