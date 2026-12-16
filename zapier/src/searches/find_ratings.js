import { call, podcastOf, podcastPath } from '../api.js'
import { PLATFORMS, podcastField, podcastOutputs } from '../fields.js'

export default {
  key: 'find_ratings',
  noun: 'Rating',
  display: { label: 'Find Rating Totals', description: "Finds your podcast's current average rating and totals." },
  operation: {
    inputFields: [
      podcastField,
      {
        key: 'platform',
        label: 'Platform',
        type: 'string',
        choices: {
          applepodcasts: PLATFORMS.applepodcasts,
          spotify: PLATFORMS.spotify,
          lovethepodcast: PLATFORMS.lovethepodcast,
          goodpods: PLATFORMS.goodpods,
          podchaser: PLATFORMS.podchaser,
        },
        helpText: 'Leave blank to combine them all.',
      },
    ],
    perform: async (z, bundle) => {
      const platform = bundle.inputData.platform || 'all'
      const [podcast, { ratings, reviews }] = await Promise.all([podcastOf(z, bundle), call(z, `${podcastPath(bundle)}/ratings`)])
      const found = ratings.find(rating => rating.platform === platform)
      if (!found) return []
      return [
        {
          id: `${bundle.inputData.podcast}-${platform}`,
          platform: PLATFORMS[platform] ?? 'All platforms',
          average: found.averageRating,
          ratings: found.total,
          reviews: platform === 'all' ? reviews.total : (reviews.byPlatform[platform] ?? 0),
          five_star: found.stars['5'] ?? 0,
          four_star: found.stars['4'] ?? 0,
          three_star: found.stars['3'] ?? 0,
          two_star: found.stars['2'] ?? 0,
          one_star: found.stars['1'] ?? 0,
          date: found.date ?? null,
          ...podcast,
        },
      ]
    },
    sample: {
      id: '64b7f0c29b1d4a0012ab0001-all',
      platform: 'All platforms',
      average: 4.8,
      ratings: 312,
      reviews: 87,
      five_star: 280,
      four_star: 20,
      three_star: 6,
      two_star: 2,
      one_star: 4,
      date: '2026-12-04T00:00:00.000Z',
      podcast_title: 'The Example Show',
      podcast_id: '64b7f0c29b1d4a0012ab0001',
    },
    outputFields: [
      { key: 'id', label: 'Totals ID' },
      { key: 'platform', label: 'Platform' },
      { key: 'average', label: 'Average rating', type: 'number' },
      { key: 'ratings', label: 'Total ratings', type: 'integer' },
      { key: 'reviews', label: 'Total reviews', type: 'integer' },
      { key: 'five_star', label: '5-star ratings', type: 'integer' },
      { key: 'four_star', label: '4-star ratings', type: 'integer' },
      { key: 'three_star', label: '3-star ratings', type: 'integer' },
      { key: 'two_star', label: '2-star ratings', type: 'integer' },
      { key: 'one_star', label: '1-star ratings', type: 'integer' },
      { key: 'date', label: 'Last updated', type: 'datetime' },
      ...podcastOutputs,
    ],
  },
}
