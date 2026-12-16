import { call } from '../api.js'

export default {
  key: 'find_podcast',
  noun: 'Podcast',
  display: { label: 'Find Podcast', description: 'Finds one of your podcasts by its title.' },
  operation: {
    inputFields: [{ key: 'title', label: 'Title', type: 'string', required: true, helpText: 'All or part of the title.' }],
    perform: async (z, bundle) => {
      const title = bundle.inputData.title.trim().toLowerCase()
      const { podcasts } = await call(z, '/podcasts', { query: { search: title } })
      return podcasts
        .map(podcast => ({
          id: podcast.id,
          title: podcast.title,
          author: podcast.artistName ?? null,
          artwork_link: podcast.artworkUrl ?? null,
          average_rating: podcast.engagementStats?.globalAverageRating ?? null,
          ratings: podcast.engagementStats?.ratings ?? null,
          reviews: podcast.engagementStats?.reviews ?? null,
        }))
        .sort((a, b) => (b.title.toLowerCase() === title) - (a.title.toLowerCase() === title))
    },
    sample: {
      id: '64b7f0c29b1d4a0012ab0001',
      title: 'The Example Show',
      author: 'Jamie Lee',
      artwork_link: 'https://example.com/artwork.jpg',
      average_rating: 4.8,
      ratings: 312,
      reviews: 87,
    },
    outputFields: [
      { key: 'id', label: 'Podcast ID' },
      { key: 'title', label: 'Title' },
      { key: 'author', label: 'Author' },
      { key: 'artwork_link', label: 'Artwork link' },
      { key: 'average_rating', label: 'Average rating', type: 'number' },
      { key: 'ratings', label: 'Ratings', type: 'integer' },
      { key: 'reviews', label: 'Reviews', type: 'integer' },
    ],
  },
}
