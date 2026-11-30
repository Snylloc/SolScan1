# Ed25519 3L offline simulation

Self-contained offline command-line demonstration. Requires Node.js 20+; no dependencies or installation needed. Generates points sequentially starting at 3L and applies fixed synthetic balance fixtures, not blockchain balances. Never use or fund these predictable test scalars.

Run from the extracted directory:

    node offline_3L_demo.mjs 10000 1000000 synthetic_results.csv

Arguments: row count (1–10000), minimum synthetic net lamports (positive integer), new output filename. The demo assumes a synthetic fee of 5000 lamports, retains qualifying rows, and sorts by synthetic net balance descending. Existing output files are not overwritten. There is no RPC integration, transaction signing, or transfer functionality. This is a standalone CLI, not the original graphical app or continuous server.
