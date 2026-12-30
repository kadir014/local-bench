(function (ns) {
  'use strict';

  function compare(value, op, target) {
    if (op === 'any' || target === '') return true;
    var number = Number(target);
    if (op === 'eq') return value === number;
    if (op === 'gte') return value >= number;
    if (op === 'lte') return value <= number;
    return true;
  }

  ns.Runs = {
    filter: function (records, state) {
      var query = state.search.trim().toLowerCase();
      var f = state.filters;
      return records.filter(function (row) {
        if (row.suite !== state.suite || row.hardware !== state.hardware) return false;
        if (state.reasoning !== 'all' && row.reasoning !== (state.reasoning === 'on')) return false;
        var searchText = [row.family, row.model, row.quant, row.protocol, row.params.total,
          row.params.active, row.context, row.gpuLayers, row.speed, row.score == null ? '' : row.score
        ].join(' ').toLowerCase();
        if (query && searchText.indexOf(query) === -1) return false;
        if (f.family && row.family !== f.family) return false;
        if (f.quant && row.quant !== f.quant) return false;
        if (f.protocol && row.protocol !== f.protocol) return false;
        return compare(row.params.total, f.paramsOp, f.paramsValue) &&
          compare(row.context, f.contextOp, f.contextValue) &&
          compare(row.gpuLayers, f.layersOp, f.layersValue);
      });
    }
  };
})(window.LocalBench = window.LocalBench || {});
