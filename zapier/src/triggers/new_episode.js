import { episodeOutputs, episodeSample, findEpisodes } from '../episodes.js'
import { podcastField } from '../fields.js'

export default {
  key: 'new_episode',
  noun: 'Episode',
  display: { label: 'New Episode', description: 'Triggers when your podcast releases a new episode.' },
  operation: {
    type: 'polling',
    inputFields: [podcastField],
    perform: (z, bundle) => findEpisodes(z, bundle, { limit: 100 }),
    sample: episodeSample,
    outputFields: episodeOutputs,
  },
}
