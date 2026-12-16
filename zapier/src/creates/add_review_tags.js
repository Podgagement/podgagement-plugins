import { call, podcastOf, podcastPath } from '../api.js'
import { REVIEW_TAGS, podcastField, toList } from '../fields.js'
import { present, reviewOutputs, reviewSample } from '../reviews.js'

export default {
  key: 'add_review_tags',
  noun: 'Review',
  display: { label: 'Add Review Tags', description: 'Adds tags to a review and keeps the ones it has.' },
  operation: {
    inputFields: [
      podcastField,
      {
        key: 'review',
        label: 'Review',
        type: 'string',
        required: true,
        dynamic: 'review_list.id.label',
        search: 'find_review.id',
      },
      {
        key: 'tags',
        label: 'Tags',
        type: 'string',
        required: true,
        list: true,
        choices: REVIEW_TAGS,
        helpText: 'The "Sponsor kit" tag shows the review to sponsors.',
      },
    ],
    perform: async (z, bundle) => {
      const path = `${podcastPath(bundle)}/reviews/${encodeURIComponent(bundle.inputData.review)}`
      // The API replaces every tag, so send the current ones too.
      const { tags } = await call(z, path)
      const [podcast, review] = await Promise.all([
        podcastOf(z, bundle),
        call(z, `${path}/tags`, { method: 'PUT', body: { tags: [...new Set([...tags, ...toList(bundle.inputData.tags)])] } }),
      ])
      return present(review, podcast)
    },
    sample: reviewSample,
    outputFields: reviewOutputs,
  },
}
