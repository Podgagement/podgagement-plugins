import { call, podcastOf, podcastPath } from '../api.js'
import { podcastField } from '../fields.js'
import { STATUSES, inquiryOutputs, inquirySample, present } from '../inquiries.js'

export default {
  key: 'update_sponsor_inquiry_status',
  noun: 'Inquiry',
  display: { label: 'Update Sponsor Inquiry Status', description: 'Updates a sponsor inquiry to new, read, or archived.' },
  operation: {
    inputFields: [
      podcastField,
      { key: 'inquiry', label: 'Inquiry', type: 'string', required: true, dynamic: 'inquiry_list.id.label' },
      { key: 'status', label: 'Status', type: 'string', required: true, choices: STATUSES },
    ],
    perform: async (z, bundle) => {
      const { inquiry: id, status } = bundle.inputData
      const [podcast, { inquiry }] = await Promise.all([
        podcastOf(z, bundle),
        call(z, `${podcastPath(bundle)}/sponsor-inquiries/${encodeURIComponent(id)}`, { method: 'PATCH', body: { status } }),
      ])
      return present(inquiry, podcast)
    },
    sample: inquirySample,
    outputFields: inquiryOutputs,
  },
}
