import { call, podcastOf, podcastPath } from '../api.js'
import { podcastField } from '../fields.js'
import { inquiryOutputs, inquirySample, present } from '../inquiries.js'

export default {
  key: 'new_sponsor_inquiry',
  noun: 'Inquiry',
  display: { label: 'New Sponsor Inquiry', description: 'Triggers when a sponsor sends an inquiry from your sponsor kit.' },
  operation: {
    type: 'polling',
    inputFields: [podcastField],
    perform: async (z, bundle) => {
      const [podcast, { inquiries }] = await Promise.all([
        podcastOf(z, bundle),
        call(z, `${podcastPath(bundle)}/sponsor-inquiries`, { query: { status: 'all', limit: 100 } }),
      ])
      return inquiries.map(inquiry => present(inquiry, podcast))
    },
    sample: inquirySample,
    outputFields: inquiryOutputs,
  },
}
