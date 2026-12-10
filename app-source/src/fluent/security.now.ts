import { Role } from '@servicenow/sdk/core'

export const adminRole = Role({
    $id: Now.ID['role-admin'],
    name: 'x_snc_aictdemo.admin',
    description: 'Can use the SICT Demo Builder: create profiles, plan and run demo builds.',
})
