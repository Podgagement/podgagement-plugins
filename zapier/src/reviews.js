import { call, podcastOf, podcastPath } from './api.js'
import { PLATFORMS, isChecked, podcastOutputs, toList } from './fields.js'

export const present = (review, podcast) => ({
  id: review.id,
  rating: review.rating ?? null,
  title: review.title ?? null,
  text: review.content ?? null,
  author: review.author?.name ?? review.author?.username ?? null,
  platform: PLATFORMS[review.platform] ?? review.platform ?? null,
  country: review.countryCode?.toUpperCase() ?? null,
  episode: review.episode ?? null,
  date: review.date ?? null,
  link: review.platformReviewUrl ?? null,
  share_link: review.shareUrl,
  tags: review.tags.join(', '),
  ...podcast,
})

export async function findReviews(z, bundle, query) {
  const { platform, rating, country, written_only, search } = bundle.inputData
  const [podcast, { reviews }] = await Promise.all([
    podcastOf(z, bundle),
    call(z, `${podcastPath(bundle)}/reviews`, {
      query: {
        platform,
        rating: toList(rating),
        countryCode: country,
        writtenOnly: isChecked(written_only) ? 'true' : undefined,
        search,
        ...query,
      },
    }),
  ])
  return reviews.map(review => present(review, podcast))
}

export const reviewSample = {
  id: '665f1c2e9b1d4a0012ab34cd',
  rating: 5,
  title: 'My favorite commute',
  text: 'Clear, friendly, and I learn something every week. Thank you for making it!',
  author: 'Jordan in Ohio',
  platform: 'Apple Podcasts',
  country: 'US',
  episode: 'How to plan a season',
  date: '2026-12-01T14:05:00.000Z',
  link: 'https://podcasts.apple.com/us/podcast/id1200361736?see-all=reviews',
  share_link: 'https://app.podgagement.com/reviews/665f1c2e9b1d4a0012ab34cd',
  tags: 'star, social',
  podcast_title: 'The Example Show',
  podcast_id: '64b7f0c29b1d4a0012ab0001',
}

export const reviewOutputs = [
  { key: 'id', label: 'Review ID' },
  { key: 'rating', label: 'Star rating', type: 'integer' },
  { key: 'title', label: 'Title' },
  { key: 'text', label: 'Text' },
  { key: 'author', label: 'Author' },
  { key: 'platform', label: 'Platform' },
  { key: 'country', label: 'Country code' },
  { key: 'episode', label: 'Episode' },
  { key: 'date', label: 'Date', type: 'datetime' },
  { key: 'link', label: 'Link on the platform' },
  { key: 'share_link', label: 'Shareable link' },
  { key: 'tags', label: 'Tags' },
  ...podcastOutputs,
]
