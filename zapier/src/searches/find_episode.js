import { episodeOutputs, episodeSample, findEpisodes } from '../episodes.js'
import { podcastField } from '../fields.js'

export default {
  key: 'find_episode',
  noun: 'Episode',
  display: { label: 'Find Episode', description: 'Finds an episode by its title, or the newest one.' },
  operation: {
    inputFields: [
      podcastField,
      { key: 'title', label: 'Title', type: 'string', helpText: 'All or part of the title. Leave blank for the newest episode.' },
    ],
    perform: (z, bundle) => findEpisodes(z, bundle, { search: bundle.inputData.title, limit: 10 }),
    sample: episodeSample,
    outputFields: episodeOutputs,
  },
}
