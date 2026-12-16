import { countryField, podcastField, ratingField, reviewPlatformField } from '../fields.js'
import { findReviews, reviewOutputs, reviewSample } from '../reviews.js'

export default {
  key: 'find_review',
  noun: 'Review',
  display: { label: 'Find Review', description: "Finds your podcast's newest review that matches." },
  operation: {
    inputFields: [
      podcastField,
      {
        key: 'search',
        label: 'Words to find',
        type: 'string',
        helpText: "Looks in the title, text, and author's name. Leave blank for the newest review.",
      },
      ratingField,
      reviewPlatformField,
      countryField,
    ],
    perform: (z, bundle) => findReviews(z, bundle, { writtenOnly: 'true', limit: 10 }),
    sample: reviewSample,
    outputFields: reviewOutputs,
  },
}
