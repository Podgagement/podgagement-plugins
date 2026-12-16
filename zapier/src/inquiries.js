import { podcastOutputs } from './fields.js'
import { splitName } from './people.js'

export const STATUSES = { new: 'New', read: 'Read', archived: 'Archived' }

export const present = (inquiry, podcast) => ({
  id: inquiry.id,
  ...splitName(inquiry.name),
  email: inquiry.email,
  company: inquiry.company ?? null,
  website: inquiry.website ?? null,
  budget: inquiry.budget ?? null,
  message: inquiry.message,
  interests: inquiry.interests.join(', '),
  sponsor_link: inquiry.linkName ?? null,
  status: STATUSES[inquiry.status] ?? inquiry.status,
  date: inquiry.createdAt,
  ...podcast,
})

export const inquirySample = {
  id: '665f1c2e9b1d4a0012ab78aa',
  name: 'Alex Morgan',
  first_name: 'Alex',
  last_name: 'Morgan',
  email: 'alex@example.com',
  company: 'Summit Outfitters',
  website: 'https://example.com',
  budget: '$1,000 to $2,500',
  message: "We'd love to sponsor four episodes this spring.",
  interests: 'Mid-roll, Newsletter',
  sponsor_link: 'Summit Outfitters',
  status: 'New',
  date: '2026-12-03T16:20:00.000Z',
  podcast_title: 'The Example Show',
  podcast_id: '64b7f0c29b1d4a0012ab0001',
}

export const inquiryOutputs = [
  { key: 'id', label: 'Inquiry ID' },
  { key: 'name', label: 'Full name' },
  { key: 'first_name', label: 'First name' },
  { key: 'last_name', label: 'Last name' },
  { key: 'email', label: 'Email' },
  { key: 'company', label: 'Company' },
  { key: 'website', label: 'Website' },
  { key: 'budget', label: 'Budget' },
  { key: 'message', label: 'Message' },
  { key: 'interests', label: 'Ad formats' },
  { key: 'sponsor_link', label: 'Private link used' },
  { key: 'status', label: 'Status' },
  { key: 'date', label: 'Date', type: 'datetime' },
  ...podcastOutputs,
]
