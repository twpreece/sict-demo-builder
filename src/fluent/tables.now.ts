import { Table, StringColumn, BooleanColumn, IntegerColumn, ReferenceColumn } from '@servicenow/sdk/core'

// Customer profile: one row per customer demo.
export const x_snc_aictdemo_profile = Table({
    name: 'x_snc_aictdemo_profile',
    label: 'SICT Demo Profile',
    display: 'name',
    schema: {
        name: StringColumn({ label: 'Name', mandatory: true, maxLength: 120 }),
        company: StringColumn({ label: 'Company', maxLength: 120 }),
        // Full profile JSON (company, naming, connectors, employees, scale, riskMix).
        config: StringColumn({ label: 'Config (JSON)', maxLength: 16000 }),
    },
})

// One row per Plan / Run request. Inserting a row starts the engine (async business rule).
export const x_snc_aictdemo_run = Table({
    name: 'x_snc_aictdemo_run',
    label: 'SICT Demo Run',
    display: 'number',
    autoNumber: { prefix: 'DMR', number: 1000, numberOfDigits: 7 },
    schema: {
        number: StringColumn({ label: 'Number', maxLength: 40 }),
        profile: ReferenceColumn({ label: 'Profile', referenceTable: 'x_snc_aictdemo_profile' }),
        dry_run: BooleanColumn({ label: 'Dry run', default: true }),
        action: StringColumn({
            label: 'Action',
            default: 'build',
            choices: { build: 'Build', verify: 'Verify', reset: 'Reset', reset_preview: 'Reset preview' },
        }),
        state: StringColumn({
            label: 'State',
            default: 'queued',
            choices: { queued: 'Queued', running: 'Running', done: 'Done', failed: 'Failed' },
        }),
        phase: StringColumn({ label: 'Current phase', maxLength: 60 }),
        progress: IntegerColumn({ label: 'Progress %', default: 0 }),
        summary: StringColumn({ label: 'Summary (JSON)', maxLength: 16000 }),
        log: StringColumn({ label: 'Log', maxLength: 16000 }),
        script: StringColumn({ label: 'Finishing script', maxLength: 1000000 }),
        script_result: StringColumn({ label: 'Finishing script result', maxLength: 16000 }),
    },
})

// Everything the engine creates is recorded here so a run can be repeated safely and rolled back.
export const x_snc_aictdemo_ledger = Table({
    name: 'x_snc_aictdemo_ledger',
    label: 'SICT Demo Ledger',
    display: 'natural_key',
    schema: {
        run: ReferenceColumn({ label: 'Run', referenceTable: 'x_snc_aictdemo_run' }),
        domain: StringColumn({ label: 'Domain', maxLength: 40 }),
        table_name: StringColumn({ label: 'Table', maxLength: 80 }),
        record_id: StringColumn({ label: 'Record sys_id', maxLength: 32 }),
        natural_key: StringColumn({ label: 'Natural key', maxLength: 200 }),
    },
    index: [{ name: 'natural_key_idx', unique: false, element: 'natural_key' }],
})

// Seed pack shipped with the app: real donor agents' lifecycle, risk, value, monitor and security rows, so a blank instance needs nothing else.
export const x_snc_aictdemo_seed = Table({
    name: 'x_snc_aictdemo_seed',
    label: 'SICT Demo Seed',
    display: 'tbl',
    schema: {
        grp: StringColumn({ label: 'Group', maxLength: 40 }),
        tbl: StringColumn({ label: 'Table', maxLength: 100 }),
        payload: StringColumn({ label: 'Rows (JSON)', maxLength: 1000000 }),
    },
    index: [{ name: 'grp_idx', unique: false, element: 'grp' }],
})
