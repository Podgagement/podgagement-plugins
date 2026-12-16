import { countryField, podcastField, ratingField, reviewPlatformField, writtenOnlyField } from '../fields.js'
import { findReviews, reviewOutputs, reviewSample } from '../reviews.js'

export default {
  key: 'new_review',
  noun: 'Review',
  display: { label: 'New Review', description: 'Triggers when your podcast gets a new rating or review.' },
  operation: {
    type: 'polling',
    inputFields: [podcastField, ratingField, writtenOnlyField, reviewPlatformField, countryField],
    perform: (z, bundle) => findReviews(z, bundle, { limit: 100 }),
    sample: reviewSample,
    outputFields: reviewOutputs,
  },
}
