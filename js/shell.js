(function () {
  'use strict';
  document.getElementById('app-root').innerHTML = `
<div class="app-shell">
    <header class="topbar">
      <a class="navbar-title" href="#top">Local Bench</a>
      <div class="topbar-right">
        <button class="icon-button theme-toggle" id="theme-toggle" type="button" aria-label="Switch color theme" title="Switch color theme"><i data-lucide="moon"></i></button>
      </div>
    </header>

    <main id="top">
      <p class="migration-note" id="demo-notice" hidden>Demo dataset · Illustrative results</p>
      <p class="migration-note" id="load-error" role="alert" hidden></p>
      <section class="philosophy" aria-labelledby="about-title">
        <div class="about-icon" aria-hidden="true"><i data-lucide="monitor"></i></div>
        <div>
          <h2 id="about-title">Local runs, real hardware</h2>
          <p>These benchmarks come from models running on my own machine with consumer hardware. Alongside scores, you’ll find token speed and peak VRAM use to help you judge what to expect on a similar setup.</p>
        </div>
      </section>
      <aside class="reasoning-note" aria-labelledby="reasoning-note-title">
        <i data-lucide="lightbulb" aria-hidden="true"></i>
        <div><h2 id="reasoning-note-title">Why are some model's reasoning scores lower than their standard one?</h2><p>Some models get stuck in a reasoning loop or reach the context limit before closing their reasoning block. When the evaluator can’t extract a final answer, the run may be marked incorrect.</p></div>
      </aside>
      <section class="intro-row">
        <div>
          <h1>Setup</h1>
          <p class="intro-copy">Choose the hardware, reasoning mode, and scoring suite.</p>
        </div>
      </section>

      <section class="control-strip" aria-label="Benchmark controls">
        <div class="control-group hardware-control">
          <label class="control-label" for="hardware-select"><i data-lucide="cpu"></i> HARDWARE</label>
          <button class="hardware-select select-like" id="hardware-select" type="button" aria-haspopup="listbox" aria-expanded="false">
            <span class="hardware-gpu-icon"><i data-lucide="cpu"></i></span>
            <span class="hardware-copy"><strong id="hardware-name">RTX 4070 desktop</strong><span id="hardware-specs" class="hardware-specs"></span></span>
            <i class="select-chevron" data-lucide="chevron-down"></i>
          </button>
          <div class="hardware-menu" id="hardware-menu" role="listbox" aria-label="Select hardware" hidden></div>
        </div>
        <div class="control-group reasoning-control">
          <span class="control-label"><span id="reasoning-icon" class="reasoning-icon" aria-hidden="true"><i data-lucide="lightbulb-off"></i></span> REASONING</span>
          <div class="segmented" id="reasoning-control" role="group" aria-label="Reasoning mode">
            <button type="button" data-value="off">Off</button>
            <button type="button" data-value="on">On</button>
            <button type="button" data-value="all">All</button>
          </div>
          <span class="control-hint" id="reasoning-hint">No hidden chain</span>
        </div>
        <div class="control-group suite-control">
          <label class="control-label" for="suite-select"><i data-lucide="chart-no-axes-column-increasing"></i> SCORING SUITE</label>
          <div class="suite-select-row">
            <div class="select-wrap"><select id="suite-select" aria-label="Scoring suite"></select><i data-lucide="chevron-down"></i></div>
            <button class="column-info suite-info" id="suite-info" type="button" aria-haspopup="dialog" aria-label="About the selected scoring suite" title="About this scoring suite"><i data-lucide="circle-help"></i></button>
          </div>
          <span class="control-hint" id="suite-hint">Composite score · higher is better</span>
        </div>
        <div class="control-stats" aria-live="polite">
          <span class="control-label"><i data-lucide="database"></i> RESULTS</span>
          <strong id="result-count">—</strong>
          <small>benchmarks shown</small>
        </div>
      </section>

      <section class="overview-grid" aria-label="Leaderboard overview">
        <div class="overview-card top-performer-card">
          <div class="card-heading"><span class="eyebrow-small">TOP SCORE</span></div>
          <div class="top-performer-content" id="top-performer"></div>
        </div>
        <div class="overview-card chart-card">
          <div class="card-heading"><span class="eyebrow-small">TOP FIVE SCORES</span><span class="chart-caption" id="chart-caption">OVERALL · REASONING OFF</span></div>
          <div class="score-chart" id="score-chart" aria-label="Top five scored benchmarks in the current view"></div>
        </div>
      </section>

      <section class="leaderboard-section">
        <div class="section-heading">
          <div>
            <h2>Leaderboard <span class="heading-count" id="heading-count">(—)</span></h2>
          </div>
          <div class="table-actions">
            <button class="secondary-button" id="filter-toggle" type="button" aria-expanded="false"><i data-lucide="sliders-horizontal"></i><span>Filters</span><span class="filter-count" id="filter-count">0</span></button>
            <button class="secondary-button" id="export-button" type="button"><i data-lucide="download"></i><span>Export CSV</span></button>
          </div>
        </div>

        <div class="search-row">
          <label class="search-box" for="search-input"><i data-lucide="search"></i><input id="search-input" type="search" placeholder="Search models, families, quantization…" autocomplete="off"><kbd>/</kbd></label>
          <div class="search-meta"><span id="sort-label">Sorted by score ↓</span><button id="clear-filters" class="clear-filters" type="button" hidden>Clear filters <i data-lucide="x"></i></button></div>
        </div>
        <div class="filters-panel" id="filters-panel" hidden>
          <div class="filter-panel-top"><span class="eyebrow-small">NARROW RESULTS</span><button type="button" class="filter-reset" id="filter-reset">Reset filters <i data-lucide="rotate-ccw"></i></button></div>
          <div class="filter-grid">
            <label class="filter-field"><span>Family</span><div class="filter-family-select"><button class="filter-select-trigger" id="filter-family-button" type="button" aria-haspopup="listbox" aria-expanded="false"><span id="filter-family-label">Any family</span><i data-lucide="chevron-down"></i></button><div class="filter-family-menu" id="filter-family-menu" role="listbox" aria-label="Filter by family" hidden></div></div></label>
            <label class="filter-field"><span>Parameters</span><select id="filter-params-op"><option value="any">Any size</option><option value="lte">≤ Less than or equal to</option><option value="gte">≥ Greater than or equal to</option><option value="eq">= Exactly</option></select><input id="filter-params-value" type="number" min="0" step="any" list="parameter-values" placeholder="Value in B" aria-label="Custom parameter size in billions"><datalist id="parameter-values"></datalist></label>
            <label class="filter-field"><span>Context window</span><select id="filter-context-op"><option value="any">Any context</option><option value="lte">≤ Less than or equal to</option><option value="gte">≥ Greater than or equal to</option><option value="eq">= Exactly</option></select><select id="filter-context-value" aria-label="Context length"></select></label>
            <label class="filter-field"><span>GPU layers loaded</span><select id="filter-layers-op"><option value="any">Any amount</option><option value="eq">= Exactly</option><option value="gte">≥ Greater than or equal to</option><option value="lte">≤ Less than or equal to</option></select><select id="filter-layers-value" aria-label="GPU layer count"></select></label>
            <label class="filter-field"><span>Quantization</span><select id="filter-quant"><option value="">Any quant</option></select></label>
            <label class="filter-field"><span>Protocol</span><select id="filter-protocol"><option value="">Any protocol</option><option value="HE_V1">HE_V1</option><option value="HE_V1_R">HE_V1_R</option></select></label>
          </div>
        </div>

        <p class="migration-note" id="legacy-notice" hidden>Some runs were split from older entries. Their performance values and protocol were copied. Edit each run to verify them for this suite.</p>
        <div class="table-wrap">
          <table class="leaderboard-table">
            <thead><tr id="table-head-row"></tr></thead>
            <tbody id="table-body"></tbody>
          </table>
          <div class="empty-state" id="empty-state" hidden><span class="empty-mark"><i data-lucide="scan-search"></i></span><strong>No benchmarks match this view.</strong><p>Try a broader search or reset the active filters.</p><button type="button" class="secondary-button" id="empty-reset">Reset filters</button></div>
        </div>
        <div class="table-footer"><span>Results reflect local runs. Background applications and system activity may have affected performance.</span></div>
      </section>
    </main>

  </div>

  <div class="modal-backdrop" id="modal-backdrop" hidden>
    <section class="modal-card" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div class="modal-topline"><span class="eyebrow-small" id="modal-kicker">FIELD NOTES</span><button class="icon-button modal-close" type="button" aria-label="Close dialog"><i data-lucide="x"></i></button></div>
      <div id="modal-content"></div>
    </section>
  </div>
  `;
})();
