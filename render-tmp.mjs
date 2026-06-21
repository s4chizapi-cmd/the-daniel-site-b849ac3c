import React from 'react'
import { render } from '@react-email/components'
import { template } from './src/lib/email-templates/class-reminder.tsx'

const html = await render(React.createElement(template.component, { name: '' }))
const text = await render(React.createElement(template.component, { name: '' }), { plainText: true })
const subject = typeof template.subject === 'function' ? template.subject({}) : template.subject
process.stdout.write(JSON.stringify({ html, text, subject }))
