import React from 'react'
import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Section,
  Text,
  Button,
  Hr,
} from '@react-email/components'
import type { TemplateEntry } from './registry'

interface Props {
  name?: string
}

const Email = ({ name }: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Kal raat 8 baje — Organic Growth Class #2 LIVE 🚀</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={heroBox}>
          <Text style={kicker}>📢 IMPORTANT — Class Reminder</Text>
          <Heading style={h1}>Organic Growth — Class #2</Heading>
          <Text style={subHeading}>Kal raat 8:00 PM par LIVE milte hain 🔥</Text>
        </Section>

        <Section style={card}>
          <Text style={greeting}>Hey{name ? ` ${name}` : ''} 👋</Text>
          <Text style={para}>
            Bhai/Behen, ye reminder hai — <strong>22 June, raat 8:00 baje</strong> humari{' '}
            <strong>Organic Growth ki 2nd class</strong> hone wali hai.
          </Text>
          <Text style={para}>
            Pichli class miss ki to koi baat nahi, par <strong>ye wali bilkul miss mat karna</strong>.
            Real strategies, live examples aur direct doubts solve honge.
          </Text>

          <Section style={detailsBox}>
            <Text style={detailRow}>📅 <strong>Date:</strong> 22 June 2026</Text>
            <Text style={detailRow}>⏰ <strong>Time:</strong> 8:00 PM IST</Text>
            <Text style={detailRow}>🎯 <strong>Topic:</strong> Organic Growth — Class #2</Text>
            <Text style={detailRow}>📍 <strong>Where:</strong> Live on the platform</Text>
          </Section>

          <Section style={{ textAlign: 'center', margin: '32px 0 8px' }}>
            <Button href="https://thedaniel.site/dashboard" style={cta}>
              Join Live Class →
            </Button>
          </Section>

          <Text style={smallNote}>
            Tip: 5 min pehle login kar lena, taaki ek bhi minute miss na ho.
          </Text>
        </Section>

        <Hr style={hr} />
        <Text style={footer}>
          See you tonight 👀<br />
          — Team Daniel
        </Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: '⏰ Kal raat 8 baje — Organic Growth Class #2 LIVE',
  displayName: 'Organic Growth Class #2 Reminder',
  previewData: { name: 'Abhishek' },
} satisfies TemplateEntry

const main = {
  backgroundColor: '#ffffff',
  fontFamily:
    '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
  margin: 0,
  padding: 0,
}
const container = { maxWidth: '600px', margin: '0 auto', padding: '24px 16px' }
const heroBox = {
  background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
  borderRadius: '16px',
  padding: '36px 28px',
  textAlign: 'center' as const,
  color: '#ffffff',
}
const kicker = {
  color: '#fbbf24',
  fontSize: '12px',
  letterSpacing: '2px',
  fontWeight: 700,
  textTransform: 'uppercase' as const,
  margin: '0 0 12px',
}
const h1 = {
  color: '#ffffff',
  fontSize: '28px',
  lineHeight: '1.2',
  fontWeight: 800,
  margin: '0 0 8px',
}
const subHeading = { color: '#cbd5e1', fontSize: '16px', margin: 0 }
const card = {
  backgroundColor: '#ffffff',
  border: '1px solid #e2e8f0',
  borderRadius: '16px',
  padding: '28px 24px',
  marginTop: '20px',
}
const greeting = { fontSize: '18px', fontWeight: 700, color: '#0f172a', margin: '0 0 8px' }
const para = { fontSize: '15px', lineHeight: '1.6', color: '#334155', margin: '0 0 14px' }
const detailsBox = {
  background: '#f8fafc',
  border: '1px solid #e2e8f0',
  borderRadius: '12px',
  padding: '18px 20px',
  margin: '20px 0',
}
const detailRow = { fontSize: '15px', color: '#0f172a', margin: '6px 0' }
const cta = {
  background: 'linear-gradient(135deg, #f59e0b 0%, #ef4444 100%)',
  color: '#ffffff',
  fontSize: '16px',
  fontWeight: 700,
  textDecoration: 'none',
  padding: '14px 32px',
  borderRadius: '10px',
  display: 'inline-block',
}
const smallNote = {
  fontSize: '13px',
  color: '#64748b',
  textAlign: 'center' as const,
  margin: '12px 0 0',
  fontStyle: 'italic' as const,
}
const hr = { borderColor: '#e2e8f0', margin: '28px 0 16px' }
const footer = {
  fontSize: '13px',
  color: '#64748b',
  textAlign: 'center' as const,
  margin: 0,
}
