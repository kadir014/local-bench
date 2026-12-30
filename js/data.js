(function (ns) {
  'use strict';

  ns.Data = {
    storageKey: 'localBench.dataset.v1',
    themeKey: 'localBench.theme.v1',
    // Edit this list to change the quantization choices in the Add Entry form.
    quantizations: [
      'F32', 'BF16', 'F16',
      'Q8_0', 'Q6_K', 'Q5_K_M', 'Q5_K_S', 'Q5_0', 'Q4_K_M', 'Q4_K_S', 'Q4_0', 'Q3_K_L', 'Q3_K_M', 'Q3_K_S', 'Q2_K',
      'IQ4_XS', 'IQ3_M', 'IQ2_XXS',
      'UD-Q8_K_XL', 'UD-Q4_K_XL', 'UD-Q2_K_XL',
      'UD-Q4_XS', 'UD-Q4_NL'
    ],
    protocolVersions: ['HE_V1', 'HE_V1_R'],
    suites: {
      humaneval: { label: 'HumanEval', short: 'HumanEval', desc: "OpenAI's dataset of hand-written 164 general Python coding tasks.", url: "https://github.com/openai/human-eval", hint: "Pass@1 score, higher is better"},
      ifeval: { label: 'IFEval', short: 'IFEval', desc: "Random subset of 150 tasks from Google's instruction-following dataset (original has 541 tasks).", url: "https://huggingface.co/datasets/google/IFEval", hint: 'Strict accuracy, higher is better' }
      //mmlu: { label: 'MMLU', short: 'MMLU', hint: 'Broad knowledge · 57 subject areas' },
      //gsm8k: { label: 'GSM8K', short: 'GSM8K', hint: 'Grade-school math · exact-match score' }
    },
    hardware: {
      desktop4070: { name: 'Daily desktop', gpu: 'RTX 4070', vram: '12 GB', cpu: 'Ryzen 5 7500F', ram: '32 GB' },
      laptop4060: { name: 'Work laptop', gpu: 'RTX 4060', vram: '8 GB', cpu: 'Ryzen 7 7840HS', ram: '32 GB' }
    },
    families: {
      Qwen: { key: 'qwen', color: '#6d55cc' },
      DeepSeek: { key: 'deepseek', color: '#3878df' },
      Llama: { key: 'meta', color: '#0877cb' },
      Gemma: { key: 'gemini', color: '#6479e2' },
      Mistral: { key: 'mistral', color: '#ef6a3a' },
      Phi: { key: 'microsoft', color: '#1687c9' },
      GLM: { key: 'zai', color: '#4254bf' },
      Yi: { key: '01ai', color: '#20a77a' },
      LiquidAI: {key: 'liquid', color: '#6b36b5'},
    },
    models: [
      { family: 'Qwen', model: 'Qwen3', hfRepo: 'Qwen/Qwen3-8B', hfRevision: 'b968826d9c46dd6066d109eabc6255188de91218', protocol: 'HE_V1', params: { total: 8, active: 8 }, quant: 'Q4_K_M', context: 16384, layers: 32, speed: 61.4, time: 42.8, vram: 7.3, scores: { overall: 76, humaneval: 72, mmlu: 78, gsm8k: 81 } },
      { family: 'Qwen', model: 'Qwen3', hfRepo: 'Qwen/Qwen3-14B', hfRevision: '40c069824f4251a91eefaf281ebe4c544efd3e18', protocol: 'HE_V1_R', params: { total: 14, active: 14 }, quant: 'Q4_K_M', context: 16384, layers: 40, speed: 37.2, time: 66.1, vram: 10.8, scores: { overall: 83, humaneval: 80, mmlu: 84, gsm8k: 86 } },
      { family: 'Qwen', model: 'Qwen3-30B-A3B', hfRepo: 'Qwen/Qwen3-30B-A3B', hfRevision: 'ad44e777bcd18fa416d9da3bd8f70d33ebb85d39', protocol: 'HE_V1', params: { total: 30, active: 3, moe: true }, quant: 'Q4_K_M', context: 32768, layers: 48, speed: 48.1, time: 51.6, vram: 11.6, scores: { overall: 86, humaneval: 84, mmlu: 87, gsm8k: 89 } },
      { family: 'DeepSeek', model: 'R1-Distill-Qwen', hfRepo: 'deepseek-ai/DeepSeek-R1-Distill-Qwen-14B', hfRevision: '1df8507178afcc1bef68cd8c393f61a886323761', protocol: 'HE_V1_R', params: { total: 14, active: 14 }, quant: 'Q4_K_M', context: 16384, layers: 40, speed: 23.6, time: 103.2, vram: 10.9, scores: { overall: 79, humaneval: 76, mmlu: 81, gsm8k: 88 } },
      { family: 'DeepSeek', model: 'R1-Distill-Llama', hfRepo: 'deepseek-ai/DeepSeek-R1-Distill-Llama-8B', hfRevision: '6a6f4aa4197940add57724a7707d069478df56b1', protocol: 'HE_V1_R', params: { total: 8, active: 8 }, quant: 'Q5_K_M', context: 8192, layers: 32, speed: 33.7, time: 73.6, vram: 8.2, scores: { overall: 70, humaneval: 65, mmlu: 73, gsm8k: 82 } },
      { family: 'Llama', model: 'Llama 3.1', hfRepo: 'meta-llama/Llama-3.1-8B-Instruct', hfRevision: '0e9e39f249a16976918f6564b8830bc894c89659', protocol: 'HE_V1', params: { total: 8, active: 8 }, quant: 'Q4_K_M', context: 8192, layers: 32, speed: 58.3, time: 44.1, vram: 7.2, scores: { overall: 69, humaneval: 67, mmlu: 71, gsm8k: 68 } },
      { family: 'Gemma', model: 'Gemma 3', hfRepo: 'google/gemma-3-12b-it', hfRevision: '96b6f1eccf38110c56df3a15bffe176da04bfd80', protocol: 'HE_V1', params: { total: 12, active: 12 }, quant: 'Q4_K_M', context: 8192, layers: 48, speed: 39.6, time: 64.9, vram: 10.1, scores: { overall: 77, humaneval: 71, mmlu: 80, gsm8k: 79 } },
      { family: 'Mistral', model: 'Mistral Small', hfRepo: 'mistralai/Mistral-Small-24B-Instruct-2501', hfRevision: '8f4e4ef338fcc155464a42e15580e27a3bc91dd9', protocol: 'HE_V1_R', params: { total: 24, active: 24 }, quant: 'Q3_K_M', context: 8192, layers: 40, speed: 29.2, time: 88.4, vram: 11.5, scores: { overall: 75, humaneval: 73, mmlu: 77, gsm8k: 75 } },
      { family: 'Phi', model: 'Phi-4', hfRepo: 'microsoft/phi-4', hfRevision: '2db69c1c3e91a05d2c64a3185acfbaf36f744e25', protocol: 'HE_V1', params: { total: 14, active: 14 }, quant: 'Q4_K_M', context: 16384, layers: 40, speed: 35.8, time: 69.2, vram: 10.4, scores: { overall: 74, humaneval: 79, mmlu: 76, gsm8k: 78 } },
      { family: 'GLM', model: 'GLM-4.1V', hfRepo: 'zai-org/GLM-4.1V-9B-Thinking', hfRevision: '3c1471e51dc811b589d4d12b1c1c7c1c941267c2', protocol: 'HE_V1_R', params: { total: 9, active: 9 }, quant: 'Q4_K_M', context: 8192, layers: 40, speed: 47.3, time: 52.4, vram: 8.6, scores: { overall: 72, humaneval: 70, mmlu: 74, gsm8k: 71 } },
      { family: 'Yi', model: 'Yi-1.5', hfRepo: '01-ai/Yi-1.5-9B-Chat', hfRevision: '1a0fc698cf883c4f5c325f026ca79f0ebd9955a5', protocol: 'HE_V1', params: { total: 9, active: 9 }, quant: 'Q5_K_M', context: 8192, layers: 32, speed: 42.9, time: 58.5, vram: 9.1, scores: { overall: 67, humaneval: 63, mmlu: 70, gsm8k: 66 } }
    ],
    resolveModelReference: function (row) {
      if (!row || !row.params) return null;
      var match = this.models.find(function (model) {
        return model.family === row.family && model.params.total === row.params.total &&
          (model.model === row.model || (row.family === 'Qwen' && row.model === 'Qwen3.5'));
      });
      return match ? { repo: match.hfRepo, revision: match.hfRevision, model: match.model, protocol: match.protocol } : null;
    },
    makeDemoData: function () {
      var records = [];
      var hardwareIds = Object.keys(this.hardware);
      var effortLabels = ['', 'Low', 'Medium', 'High', 'Extended', 'Max'];
      this.models.forEach(function (model, index) {
        hardwareIds.forEach(function (hardwareId, hardwareIndex) {
          [false, true].forEach(function (reasoning) {
            if (hardwareId === 'laptop4060' && model.params.total > 14 && index % 2 === 1) return;
            var laptop = hardwareId === 'laptop4060';
            var effort = reasoning ? effortLabels[(index + hardwareIndex * 2) % effortLabels.length] : '';
            var speedFactor = laptop ? 0.77 : 1;
            var memoryFactor = laptop ? 0.68 : 1;
            var reasoningScore = reasoning ? 2 : 0;
            var totalLayers = model.layers;
            var gpuLayers = Math.max(8, Math.min(totalLayers, Math.floor(totalLayers * memoryFactor)));
            var quant = model.quant;
            if (laptop && model.params.total >= 14 && quant === 'Q4_K_M') quant = 'Q3_K_M';
            Object.keys(ns.Data.suites).forEach(function (suite) {
              var baseScore = suite === 'ifeval' ? model.scores.overall - 2 + index % 4 : model.scores[suite];
              if (!Number.isFinite(baseScore)) return;
              var isInstruction = suite === 'ifeval';
              records.push({
              id: model.family.toLowerCase() + '-' + index + '-' + hardwareId + '-' + (reasoning ? 'r' : 'n') + '-' + suite,
              family: model.family,
              model: model.model,
              params: Object.assign({}, model.params),
              quant: quant,
              context: laptop && model.context > 16384 ? 16384 : model.context,
              gpuLayers: gpuLayers,
              totalLayers: totalLayers,
              suite: suite,
              score: Math.min(99, baseScore + reasoningScore + (reasoning ? 3 : 0) - (laptop ? 1 : 0)),
              llmTime: +(model.time / speedFactor * (reasoning ? 1.28 : 1) * (isInstruction ? 0.81 : 1)).toFixed(1),
              speed: +(model.speed * speedFactor * (reasoning ? 0.83 : 1) * (isInstruction ? 0.94 : 1)).toFixed(1),
              peakVram: +(model.vram * (laptop ? 0.76 : 1) + (reasoning ? 0.25 : 0) + (isInstruction ? 0.15 : 0)).toFixed(1),
              protocol: isInstruction ? (reasoning ? 'IFE_V1_R' : 'IFE_V1') : model.protocol,
              hardware: hardwareId,
              reasoning: reasoning,
              effort: effort,
              hfRepo: model.hfRepo,
              hfRevision: model.hfRevision,
              timestamp: '2026-02-' + String(10 + (index % 17)).padStart(2, '0')
              });
            });
          });
        });
      });
      return records;
    },
    columnInfo: {
      family: { title: 'Family', description: 'The organization or model family behind a checkpoint. A family mark is shown when one is available.', affects: 'Useful for comparing model lineages. It does not affect the score itself.' },
      model: { title: 'Model', description: 'A model name can cover multiple sizes or releases. Check Params and Quant for the exact loaded artifact.', affects: 'Scores should be similar with same models and similar parameters.' },
      params: { title: 'Parameters', description: 'Total learned parameters in the model. Mixture-of-experts (MoE) models show total size first and active parameters beneath it.', affects: 'Total size drives storage and memory needs. Active parameters are the experts used per token.' },
      quant: { title: 'Quantization', description: 'The weight format used to fit the model on consumer hardware, such as Q4_K_M.', affects: 'Lower bit formats usually use less VRAM and can run faster. They can reduce quality, results should be compared at similar quantization.' },
      context: { title: 'Context', description: 'The token budget allocated when the model was loaded. It is a capacity setting, not the number of tokens used in every prompt.', affects: 'Larger context allocations reserve more memory and can lower the amount of model that fits in VRAM.' },
      gpuLayers: { title: 'GPU layers', description: 'How many transformer layers were offloaded to the GPU, shown as the count and percent of all layers.', affects: 'More layers on the GPU usually increase generation speed. CPU offload can keep a larger model runnable at lower speed.' },
      score: { title: 'Score', description: 'The percentage recorded for this run in the selected suite.', affects: 'Scores are most comparable within the same suite, protocol, reasoning state, and effort label. A dash indicates an unscored run.' },
      llmTime: { title: 'LLM time', description: 'Wall time spent generating model output, excluding setup, loading and evaluation.', affects: 'This is total generation time for the run. Evaluation and scoring is not included.' },
      speed: { title: 'Speed', description: 'Average generated tokens per second across the benchmark process.', affects: 'This is a run average, so prompt length, output length, and reasoning may all change the number.' },
      peakVram: { title: 'Peak VRAM', description: 'Highest total GPU memory use observed while the benchmark was running.', affects: 'It measures the whole GPU, not an isolated model allocation. Desktop and system activity can alter this figure.' },
      protocol: { title: 'Protocol', description: 'A protocol is like a version number for a benchmark run. It specifies the environment and parameters for that run. For context, the protocol includes temperature, max tokens, sampling parameters, penalty parameters, system prompt, user prompt, and the seed.', affects: 'Two protocol versions are not better or worse than each other. They may use different prompts or sampling settings, so their results may not be exactly comparable. We show the protocol to make those differences transparent.' }
    }
  };
})(window.LocalBench = window.LocalBench || {});
