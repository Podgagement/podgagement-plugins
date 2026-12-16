import { call, isBlank, podcastOf, podcastPath } from '../api.js'
import { PLATFORMS, countryField, podcastField, podcastOutputs } from '../fields.js'

/** Every chart the podcast has ever been in. Without the old ones, returning to a chart would look like a new record. */
async function allCharts(z, bundle, query) {
  const charts = []
  let offset = 0
  while (offset !== null) {
    const result = await call(z, `${podcastPath(bundle)}/rankings/charts`, {
      query: { ...query, currentOnly: 'false', limit: 500, offset },
    })
    charts.push(...result.charts)
    offset = result.page.nextOffset ?? null
  }
  return charts
}

export default {
  key: 'new_chart_high',
  noun: 'Rank',
  display: {
    label: 'New Highest Chart Rank',
    description: 'Triggers when your podcast reaches its best rank ever in a podcast chart.',
  },
  operation: {
    type: 'polling',
    inputFields: [
      podcastField,
      {
        key: 'top',
        label: 'Worst rank to include',
        type: 'integer',
        default: '50',
        helpText: 'For example, 10 triggers only for ranks 1 through 10.',
      },
      {
        key: 'platform',
        label: 'Platform',
        type: 'string',
        choices: { applepodcasts: PLATFORMS.applepodcasts, spotify: PLATFORMS.spotify },
        helpText: 'Leave blank for both.',
      },
      countryField,
    ],
    perform: async (z, bundle) => {
      const { platform, country, top } = bundle.inputData
      const [podcast, charts] = await Promise.all([
        podcastOf(z, bundle),
        allCharts(z, bundle, { platform, countryCode: country }),
      ])
      const worst = isBlank(top) ? Infinity : Number(top)
      return charts
        .filter(chart => chart.highestRank <= worst)
        .sort((a, b) => b.highestRankDate.localeCompare(a.highestRankDate))
        .map(chart => ({
          // The rank is part of the id, so beating the record triggers again.
          id: [chart.platform, chart.countryCode, chart.genreId, chart.type, chart.highestRank].join('-'),
          rank: chart.highestRank,
          date: chart.highestRankDate,
          platform: PLATFORMS[chart.platform],
          country: chart.countryName ?? chart.countryCode.toUpperCase(),
          country_code: chart.countryCode.toUpperCase(),
          category: chart.genreName ?? null,
          chart_type: chart.typeName ?? chart.type,
          current_rank: chart.rank ?? null,
          ...podcast,
        }))
    },
    sample: {
      id: 'applepodcasts-us-1321-top-12',
      rank: 12,
      date: '2026-12-04T15:00:00.000Z',
      platform: 'Apple Podcasts',
      country: 'United States',
      country_code: 'US',
      category: 'Business',
      chart_type: 'Top podcasts',
      current_rank: 12,
      podcast_title: 'The Example Show',
      podcast_id: '64b7f0c29b1d4a0012ab0001',
    },
    outputFields: [
      { key: 'id', label: 'Rank ID' },
      { key: 'rank', label: 'New highest rank', type: 'integer' },
      { key: 'date', label: 'Date reached', type: 'datetime' },
      { key: 'platform', label: 'Platform' },
      { key: 'country', label: 'Country' },
      { key: 'country_code', label: 'Country code' },
      { key: 'category', label: 'Category' },
      { key: 'chart_type', label: 'Chart type' },
      { key: 'current_rank', label: 'Current rank', type: 'integer' },
      ...podcastOutputs,
    ],
  },
}
