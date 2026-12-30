# Submitting a benchmark

Open a GitHub issue and select **Benchmark submission**. Submit one issue per run. You do not need to fork the repository, edit files, or open a pull request.

Include the exact model revision, hardware, settings, protocol and measured results. Add logs or screenshots if available. If a run failed, report that in the notes and use N/A for the score when appropriate.

The maintainer reviews submissions individually and decides which runs to include. A submission does not guarantee publication. The maintainer may ask for clarification before adding a run.

## Requesting a model

If you would like the maintainer to test a model, open a **Model request** issue. Include the model link and preferred suite or quantization if you have one. Requests are considered based on hardware compatibility and available time. A request does not guarantee a run or a leaderboard entry.

## Benchmark runner

The leaderboard's original runs were collected with a Python runner using [llama-cpp-python](https://github.com/JamePeng/llama-cpp-python). Its protocol settings define how the runs are measured. A separate repository for the runner is planned. Its link will be added here when it is published.

When available, using the same runner and protocol version is recommended for comparable results. Include the runner version or commit and protocol in your submission. Runs from other tools can be submitted for review; describe the settings and any differences clearly.