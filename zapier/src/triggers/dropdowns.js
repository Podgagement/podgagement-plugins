import { call, podcastPath } from '../api.js'

// Hidden triggers that fill in dropdown menus.
const menu = (key, noun, perform) => ({
  key,
  noun,
  display: { label: `List ${noun} Choices`, description: 'Triggers when a menu needs its choices.', hidden: true },
  operation: { type: 'polling', perform, sample: { id: '64b7f0c29b1d4a0012ab0001', label: 'An example' } },
})

const shorten = text => (text?.length > 60 ? `${text.slice(0, 60).trimEnd()}…` : text)

export const podcastList = menu('podcast_list', 'Podcast', async z => {
  const { podcasts } = await call(z, '/podcasts')
  return podcasts.map(({ id, title }) => ({ id, label: title })).sort((a, b) => a.label.localeCompare(b.label))
})

export const reviewList = menu('review_list', 'Review', async (z, bundle) => {
  if (!bundle.inputData.podcast) return []
  const { reviews } = await call(z, `${podcastPath(bundle)}/reviews`, { query: { limit: 100 } })
  return reviews.map(({ id, rating, title, content, author }) => ({
    id,
    label: [rating && `${rating}★`, shorten(title || content), author?.name && `(${author.name})`].filter(Boolean).join(' '),
  }))
})

export const messageList = menu('message_list', 'Message', async (z, bundle) => {
  if (!bundle.inputData.podcast) return []
  const { messages } = await call(z, `${podcastPath(bundle)}/messages`, { query: { limit: 100 } })
  return messages.map(({ id, subject, content, transcript, author }) => ({
    id,
    label: [shorten(subject || content || transcript) || 'Voicemail', author?.name && `(${author.name})`].filter(Boolean).join(' '),
  }))
})

export const inquiryList = menu('inquiry_list', 'Inquiry', async (z, bundle) => {
  if (!bundle.inputData.podcast) return []
  const { inquiries } = await call(z, `${podcastPath(bundle)}/sponsor-inquiries`, { query: { status: 'all', limit: 100 } })
  return inquiries.map(({ id, name, company }) => ({ id, label: company ? `${company} (${name})` : name }))
})
