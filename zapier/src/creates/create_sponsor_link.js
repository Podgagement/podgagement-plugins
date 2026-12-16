import { call, podcastOf, podcastPath } from '../api.js'
import { podcastField, podcastOutputs } from '../fields.js'

export default {
  key: 'create_sponsor_link',
  noun: 'Link',
  display: { label: 'Create Sponsor Link', description: 'Creates a private link to your sponsor kit for one sponsor.' },
  operation: {
    inputFields: [
      podcastField,
      {
        key: 'name',
        label: 'Sponsor name',
        type: 'string',
        required: true,
        helpText: "Used to count this sponsor's visits and inquiries.",
      },
    ],
    perform: async (z, bundle) => {
      const [podcast, { link }] = await Promise.all([
        podcastOf(z, bundle),
        call(z, `${podcastPath(bundle)}/sponsor-kit/links`, { method: 'POST', body: { name: bundle.inputData.name } }),
      ])
      return { id: link.key, name: link.name, link: link.url, pdf_link: link.mediaKitPdf, date: link.createdAt, ...podcast }
    },
    sample: {
      id: 'x7k2m9',
      name: 'Summit Outfitters',
      link: 'https://sponsorthepodcast.com/example?k=x7k2m9',
      pdf_link: 'https://sponsorthepodcast.com/example/media-kit?k=x7k2m9',
      date: '2026-12-05T12:00:00.000Z',
      podcast_title: 'The Example Show',
      podcast_id: '64b7f0c29b1d4a0012ab0001',
    },
    outputFields: [
      { key: 'id', label: 'Link ID' },
      { key: 'name', label: 'Sponsor name' },
      { key: 'link', label: 'Sponsor kit link' },
      { key: 'pdf_link', label: 'PDF media kit link' },
      { key: 'date', label: 'Date created', type: 'datetime' },
      ...podcastOutputs,
    ],
  },
}
