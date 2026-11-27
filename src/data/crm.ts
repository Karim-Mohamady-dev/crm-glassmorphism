export type Stage = 'new' | 'contacted' | 'negotiation' | 'won'

export interface Deal {
  id: string
  title: string
  company: string
  contact: string
  value: number // USD
  stage: Stage
  created: string // ISO date, November 2026
}

export interface Contact {
  id: string
  name: string
  company: string
  email: string
  phone: string
  role: string
}

export interface Activity {
  id: string
  kind: 'call' | 'email' | 'meeting' | 'deal' | 'contact'
  text: string
  when: string // ISO datetime
}

export const STAGES: Stage[] = ['new', 'contacted', 'negotiation', 'won']

export const NEXT_STAGE: Record<Stage, Stage | null> = {
  new: 'contacted',
  contacted: 'negotiation',
  negotiation: 'won',
  won: null,
}

export const PREV_STAGE: Record<Stage, Stage | null> = {
  new: null,
  contacted: 'new',
  negotiation: 'contacted',
  won: 'negotiation',
}

// Demo deals for a fictional CRM ("Prism CRM").
// "Pipeline value this month" = the sum of ALL deal values created this
// month (won + open). The values below sum to exactly $17,250 —
// verified by script, see README.
export const DEALS: Deal[] = [
  { id: 'DL-101', title: 'Website redesign retainer', company: 'Northwind Studio', contact: 'Amelia Foster', value: 1200, stage: 'new', created: '2026-11-03' },
  { id: 'DL-102', title: 'Brand refresh package', company: 'Lumen Labs', contact: 'Jack Thompson', value: 850, stage: 'new', created: '2026-11-05' },
  { id: 'DL-103', title: 'Mobile app build', company: 'Orbit Works', contact: 'Priya Nair', value: 2400, stage: 'contacted', created: '2026-11-08' },
  { id: 'DL-104', title: 'E-commerce storefront', company: 'Drift & Co', contact: 'Tom Becker', value: 1500, stage: 'contacted', created: '2026-11-10' },
  { id: 'DL-105', title: 'SaaS onboarding platform', company: 'Halo Systems', contact: 'Grace Liu', value: 3800, stage: 'negotiation', created: '2026-11-12' },
  { id: 'DL-106', title: 'Analytics dashboard', company: 'Nimbus Data', contact: 'Daniel Osei', value: 2900, stage: 'negotiation', created: '2026-11-15' },
  { id: 'DL-107', title: 'Annual support contract', company: 'Aurora Media', contact: 'Elena Petrova', value: 2100, stage: 'won', created: '2026-11-18' },
  { id: 'DL-108', title: 'SEO starter pack', company: 'Beacon Digital', contact: 'Sam Whitfield', value: 1400, stage: 'won', created: '2026-11-20' },
  { id: 'DL-109', title: 'Social media kit', company: 'Fern & Field', contact: 'Hana Sato', value: 700, stage: 'won', created: '2026-11-23' },
  { id: 'DL-110', title: 'Logo & icon set', company: 'Marble & Pine', contact: 'Chris Nolan', value: 400, stage: 'won', created: '2026-11-25' },
]

// 1200 + 850 + 2400 + 1500 + 3800 + 2900 + 2100 + 1400 + 700 + 400 = 17,250

export const CONTACTS: Contact[] = [
  { id: 'CT-01', name: 'Amelia Foster', company: 'Northwind Studio', email: 'amelia@northwind.studio', phone: '+1 415 555 0132', role: 'Marketing Director' },
  { id: 'CT-02', name: 'Jack Thompson', company: 'Lumen Labs', email: 'jack@lumenlabs.io', phone: '+1 212 555 0178', role: 'Founder' },
  { id: 'CT-03', name: 'Priya Nair', company: 'Orbit Works', email: 'priya@orbitworks.co', phone: '+1 312 555 0114', role: 'Product Lead' },
  { id: 'CT-04', name: 'Tom Becker', company: 'Drift & Co', email: 'tom@driftandco.com', phone: '+1 617 555 0190', role: 'Operations Manager' },
  { id: 'CT-05', name: 'Grace Liu', company: 'Halo Systems', email: 'grace@halosystems.dev', phone: '+1 206 555 0146', role: 'CTO' },
  { id: 'CT-06', name: 'Daniel Osei', company: 'Nimbus Data', email: 'daniel@nimbusdata.ai', phone: '+1 512 555 0121', role: 'Head of Data' },
  { id: 'CT-07', name: 'Elena Petrova', company: 'Aurora Media', email: 'elena@auroramedia.tv', phone: '+1 646 555 0163', role: 'Content Director' },
  { id: 'CT-08', name: 'Sam Whitfield', company: 'Beacon Digital', email: 'sam@beacondigital.agency', phone: '+1 303 555 0187', role: 'Growth Lead' },
  { id: 'CT-09', name: 'Hana Sato', company: 'Fern & Field', email: 'hana@fernfield.shop', phone: '+1 503 555 0155', role: 'E-commerce Manager' },
  { id: 'CT-10', name: 'Chris Nolan', company: 'Marble & Pine', email: 'chris@marblepine.com', phone: '+1 718 555 0109', role: 'Creative Director' },
]

export const ACTIVITIES: Activity[] = [
  { id: 'AC-01', kind: 'meeting', text: 'Discovery call with Grace Liu — Halo Systems SaaS onboarding', when: '2026-11-26T15:30:00' },
  { id: 'AC-02', kind: 'email', text: 'Proposal sent to Daniel Osei — Nimbus Data analytics dashboard', when: '2026-11-26T11:05:00' },
  { id: 'AC-03', kind: 'call', text: 'Follow-up call with Priya Nair — Orbit Works mobile app', when: '2026-11-25T16:40:00' },
  { id: 'AC-04', kind: 'deal', text: 'Deal won: Annual support contract — Aurora Media ($2,100)', when: '2026-11-25T10:15:00' },
  { id: 'AC-05', kind: 'email', text: 'Intro email to Jack Thompson — Lumen Labs brand refresh', when: '2026-11-24T09:20:00' },
  { id: 'AC-06', kind: 'meeting', text: 'Kickoff meeting with Elena Petrova — Aurora Media', when: '2026-11-22T14:00:00' },
  { id: 'AC-07', kind: 'call', text: 'Check-in call with Tom Becker — Drift & Co storefront', when: '2026-11-21T13:45:00' },
  { id: 'AC-08', kind: 'deal', text: 'New deal created: Social media kit — Fern & Field ($700)', when: '2026-11-23T09:00:00' },
]

export function money(n: number): string {
  return '$' + n.toLocaleString('en-US')
}
