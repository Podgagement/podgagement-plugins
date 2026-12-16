import { podcastOutputs } from './fields.js'
import { splitName } from './people.js'

export const present = (message, podcast) => ({
  id: message.id,
  type: message.type === 'voice' ? 'Voicemail' : 'Written message',
  subject: message.subject ?? null,
  text: message.content || message.transcript || null,
  audio_link: message.audioUrl ?? null,
  ...splitName(message.author?.name),
  email: message.author?.email ?? null,
  episode: message.episode ?? null,
  country: message.countryCode?.toUpperCase() ?? null,
  can_share: message.consent ?? false,
  date: message.createdAt ?? null,
  share_link: message.shareUrl,
  tags: message.tags.join(', '),
  ...podcast,
})

export const messageSample = {
  id: '665f1c2e9b1d4a0012ab56ef',
  type: 'Voicemail',
  subject: 'A question about editing',
  text: 'Hi! I love the show. How long do you spend editing each episode?',
  audio_link: 'https://example.com/voicemail.mp3',
  name: 'Sam Rivera',
  first_name: 'Sam',
  last_name: 'Rivera',
  email: 'sam@example.com',
  episode: 'How to plan a season',
  country: 'GB',
  can_share: true,
  date: '2026-12-02T09:30:00.000Z',
  share_link: 'https://podcastfeedback.com/64b7f0c29b1d4a0012ab0001/feedback/665f1c2e9b1d4a0012ab56ef',
  tags: 'star',
  podcast_title: 'The Example Show',
  podcast_id: '64b7f0c29b1d4a0012ab0001',
}

export const messageOutputs = [
  { key: 'id', label: 'Message ID' },
  { key: 'type', label: 'Type' },
  { key: 'subject', label: 'Subject' },
  { key: 'text', label: 'Text or transcript' },
  { key: 'audio_link', label: 'Voicemail audio' },
  { key: 'name', label: 'Full name' },
  { key: 'first_name', label: 'First name' },
  { key: 'last_name', label: 'Last name' },
  { key: 'email', label: 'Email' },
  { key: 'episode', label: 'Episode' },
  { key: 'country', label: 'Country code' },
  { key: 'can_share', label: 'Agreed to be shared on the show', type: 'boolean' },
  { key: 'date', label: 'Date', type: 'datetime' },
  { key: 'share_link', label: 'Shareable link' },
  { key: 'tags', label: 'Tags' },
  ...podcastOutputs,
]
