import { ScriptInclude, BusinessRule } from '@servicenow/sdk/core'

export const AictDemoBuilder = ScriptInclude({
    $id: Now.ID['si-aict-demo-builder'],
    name: 'AictDemoBuilder',
    active: true,
    accessibleFrom: 'package_private',
    description: 'Engine: plans and runs a customer-specific SICT demo build, domain by domain, with a ledger and a verifier.',
    script: Now.include('../server/AictDemoBuilder.server.js'),
})

export const AictFootprint = ScriptInclude({
    $id: Now.ID['si-aict-footprint'],
    name: 'AictFootprint',
    active: true,
    accessibleFrom: 'package_private',
    description: 'Footprint cloner: copies a donor agent\'s lifecycle, risk, value, monitor and security rows to new agents. Also pasted into the generated global script.',
    script: Now.include('../server/AictFootprint.server.js'),
})

// Inserting a run starts the engine in the background.
export const startRun = BusinessRule({
    $id: Now.ID['br-start-run'],
    name: 'SICT Demo Builder - start run',
    table: 'x_snc_aictdemo_run',
    when: 'async',
    action: ['insert'],
    active: true,
    script: `new x_snc_aictdemo.AictDemoBuilder().execute(current.getUniqueValue());`,
})
