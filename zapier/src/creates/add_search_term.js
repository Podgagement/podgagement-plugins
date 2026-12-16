import { call, podcastOf, podcastPath } from '../api.js'
import { podcastField, podcastOutputs } from '../fields.js'

export default {
  key: 'add_search_term',
  noun: 'Search Term',
  display: { label: 'Track Search Term', description: 'Starts tracking where your podcast ranks for a search term.' },
  operation: {
    inputFields: [
      podcastField,
      {
        key: 'search_term',
        label: 'Search term',
        type: 'string',
        required: true,
        helpText: "Words a listener might type in a podcast app. Each new one counts toward your plan's limit.",
      },
    ],
    perform: async (z, bundle) => {
      const [podcast, term] = await Promise.all([
        podcastOf(z, bundle),
        call(z, `${podcastPath(bundle)}/search-terms`, { method: 'POST', body: { searchTerm: bundle.inputData.search_term } }),
      ])
      return {
        id: term.searchTermId,
        search_term: term.displaySearchTerm,
        already_tracked: term.alreadyTracked,
        terms_used: term.used,
        terms_allowed: term.limit,
        ...podcast,
      }
    },
    sample: {
      id: '665f1c2e9b1d4a0012abcc11',
      search_term: 'small business podcast',
      already_tracked: false,
      terms_used: 4,
      terms_allowed: 10,
      podcast_title: 'The Example Show',
      podcast_id: '64b7f0c29b1d4a0012ab0001',
    },
    outputFields: [
      { key: 'id', label: 'Search term ID' },
      { key: 'search_term', label: 'Search term' },
      { key: 'already_tracked', label: 'Was already tracked', type: 'boolean' },
      { key: 'terms_used', label: 'Search terms used', type: 'integer' },
      { key: 'terms_allowed', label: 'Search terms allowed', type: 'integer' },
      ...podcastOutputs,
    ],
  },
}
