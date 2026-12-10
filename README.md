# SICT Demo Builder (x_snc_aictdemo)

Builds customer-specific demo data for the Super Intelligent Control Tower (SICT). Fill in the customer, pick connectors,
tune each feature, press Build. Built with the Now SDK (Fluent) and React.

## Install
`npm install && npm run build && npm run deploy` (needs `now-sdk auth`). Requires the SICT apps (sn_aict, sn_ai_governance,
sn_grc_ai_gov, sn_ai_observe, sn_value_engine, sn_ai_security) and at least one governed AI agent already on the instance to model new agents on.
Role `x_snc_aictdemo.admin` opens the app (an administrator is needed for the last step). Pressing Build is the consent to write; set system property `x_snc_aictdemo.block_writes` = `true` to block writing.

## How it works
- Customer page: company, connectors (Microsoft, Databricks, Anthropic, Google, Amazon, Salesforce, SAP, IBM), people, risk frameworks/mix.
- Customize each feature page: per-feature settings and presets (see DIAL_AREAS in catalog.ts).
- Build: people -> vendors -> agents (asset, CI, governance, GRC, model) -> lifecycle -> risk -> security -> monitor -> value -> verify.
  Everything an agent owns is cloned from a real donor agent of the same risk tier (see `_donors`, `AictFootprint`), with ids, owners and dates remapped.
- One click: the Build page builds, runs the finishing step as the signed-in administrator (POST to /sys.scripts.do, scope global), then runs Verify.
- Finishing script detail: the product locks sessions, traces, spans and security tables against creation by other apps. Build generates a script;
  an administrator pastes it once into System Definition > Scripts - Background (scope Global). It switches `create` on for only those tables,
  writes the rows and restores every flag (try/finally). Then press Verify.
- Verify checks every agent for Lifecycle, Risk, Monitor, Security and Value rows and for traces on each session.
- Reset for a new customer removes everything the app created (ledger plus rows attached to those agents), restores the highlighted framework settings, and clears the ledger. Wipe of other data is not offered.

## Known limits
- Dial coverage: managed %, risk mix, phase mix (deploy vs assess), usage level and sessions-per-asset drive data today. The remaining dials are saved but not applied yet.
- Agent map card clips beyond ~5 vendors (product UI, not fixable here).
- Verify flags agents with no security status; donor pool decides security richness.
- Re-running Build on existing agents repairs in place; partial Monitor data from a failed script run cannot be completed (locked tables, no deletes).
