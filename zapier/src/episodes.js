import { call, podcastOf, podcastPath } from './api.js'
import { podcastOutputs } from './fields.js'

export async function findEpisodes(z, bundle, query) {
  const [podcast, { episodes }] = await Promise.all([
    podcastOf(z, bundle),
    call(z, `${podcastPath(bundle)}/episodes`, { query }),
  ])
  return episodes.map(episode => ({
    id: episode.id,
    title: episode.title,
    date: episode.date ?? null,
    type: episode.episodeType ?? 'full',
    season: episode.episodeSeason ?? null,
    number: episode.episodeNumber ?? null,
    duration: episode.duration ?? null,
    link: episode.url ?? null,
    audio_link: episode.audioUrl ?? null,
    image_link: episode.imageUrl ?? null,
    ...podcast,
  }))
}

export const episodeSample = {
  id: '665f1c2e9b1d4a0012ab90bb',
  title: 'How to plan a season',
  date: '2026-12-01T10:00:00.000Z',
  type: 'full',
  season: 3,
  number: 42,
  duration: 1815,
  link: 'https://example.com/episodes/42',
  audio_link: 'https://example.com/episodes/42.mp3',
  image_link: 'https://example.com/episodes/42.jpg',
  podcast_title: 'The Example Show',
  podcast_id: '64b7f0c29b1d4a0012ab0001',
}

export const episodeOutputs = [
  { key: 'id', label: 'Episode ID' },
  { key: 'title', label: 'Title' },
  { key: 'date', label: 'Release date', type: 'datetime' },
  { key: 'type', label: 'Type' },
  { key: 'season', label: 'Season', type: 'integer' },
  { key: 'number', label: 'Episode number', type: 'integer' },
  { key: 'duration', label: 'Duration (in seconds)', type: 'integer' },
  { key: 'link', label: 'Episode link' },
  { key: 'audio_link', label: 'Audio link' },
  { key: 'image_link', label: 'Image link' },
  ...podcastOutputs,
]
