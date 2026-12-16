import { call, podcastOf, podcastPath } from '../api.js'
import { podcastField } from '../fields.js'
import { messageOutputs, messageSample, present } from '../messages.js'

export default {
  key: 'new_message',
  noun: 'Message',
  display: {
    label: 'New Listener Message',
    description: 'Triggers when a listener sends your podcast a message or voicemail.',
  },
  operation: {
    type: 'polling',
    inputFields: [
      podcastField,
      {
        key: 'type',
        label: 'Type',
        type: 'string',
        choices: { text: 'Written messages', voice: 'Voicemails' },
        helpText: 'Leave blank for both. Voicemails trigger once their transcript is ready.',
      },
    ],
    perform: async (z, bundle) => {
      const [podcast, { messages }] = await Promise.all([
        podcastOf(z, bundle),
        call(z, `${podcastPath(bundle)}/messages`, { query: { type: bundle.inputData.type, limit: 100 } }),
      ])
      // A Zap runs once per message, so wait until a voicemail has its transcript.
      return messages
        .filter(({ transcriptionStatus }) => transcriptionStatus !== 'pending')
        .map(message => present(message, podcast))
    },
    sample: messageSample,
    outputFields: messageOutputs,
  },
}
