import { call, podcastOf, podcastPath } from '../api.js'
import { MESSAGE_TAGS, podcastField, toList } from '../fields.js'
import { messageOutputs, messageSample, present } from '../messages.js'

export default {
  key: 'add_message_tags',
  noun: 'Message',
  display: { label: 'Add Message Tags', description: 'Adds tags to a listener message and keeps the ones it has.' },
  operation: {
    inputFields: [
      podcastField,
      { key: 'message', label: 'Message', type: 'string', required: true, dynamic: 'message_list.id.label' },
      { key: 'tags', label: 'Tags', type: 'string', required: true, list: true, choices: MESSAGE_TAGS },
    ],
    perform: async (z, bundle) => {
      const path = `${podcastPath(bundle)}/messages/${encodeURIComponent(bundle.inputData.message)}`
      // The API replaces every tag, so send the current ones too.
      const { tags } = await call(z, path)
      const [podcast, message] = await Promise.all([
        podcastOf(z, bundle),
        call(z, `${path}/tags`, { method: 'PUT', body: { tags: [...new Set([...tags, ...toList(bundle.inputData.tags)])] } }),
      ])
      return present(message, podcast)
    },
    sample: messageSample,
    outputFields: messageOutputs,
  },
}
