import { UiPage, Record, ApplicationMenu } from '@servicenow/sdk/core'
import page from '../client/index.html'
import { adminRole } from './security.now'

export const builderPage = UiPage({
    $id: Now.ID['builder-page'],
    endpoint: 'x_snc_aictdemo_builder.do',
    description: 'SICT Demo Builder: customer form, connector toggles, plan and build.',
    category: 'general',
    html: page,
    direct: true,
})

const menu = ApplicationMenu({
    $id: Now.ID['builder-menu'],
    title: 'SICT Demo Builder',
    hint: 'Build customer-specific demo data for the Super Intelligent Control Tower',
    roles: [adminRole, 'admin'],
    active: true,
})

export const builderModule = Record({
    $id: Now.ID['builder-module'],
    table: 'sys_app_module',
    data: {
        title: 'Open Demo Builder',
        application: menu,
        link_type: 'DIRECT',
        query: 'x_snc_aictdemo_builder.do',
        hint: 'Customer form, connectors, plan and build',
        roles: [adminRole, 'admin'],
        active: true,
        order: 100,
    },
})
