import zapier from 'zapier-platform-core'
import pkg from './package.json' with { type: 'json' }
import authentication from './src/authentication.js'
import { authorize, explainErrors } from './src/api.js'
import addMessageTags from './src/creates/add_message_tags.js'
import addReviewTags from './src/creates/add_review_tags.js'
import addSearchTerm from './src/creates/add_search_term.js'
import createSponsorLink from './src/creates/create_sponsor_link.js'
import updateSponsorInquiryStatus from './src/creates/update_sponsor_inquiry_status.js'
import findEpisode from './src/searches/find_episode.js'
import findPodcast from './src/searches/find_podcast.js'
import findRatings from './src/searches/find_ratings.js'
import findReview from './src/searches/find_review.js'
import newChartHigh from './src/triggers/new_chart_high.js'
import newEpisode from './src/triggers/new_episode.js'
import newMessage from './src/triggers/new_message.js'
import newReview from './src/triggers/new_review.js'
import newSponsorInquiry from './src/triggers/new_sponsor_inquiry.js'
import { inquiryList, messageList, podcastList, reviewList } from './src/triggers/dropdowns.js'

const byKey = items => Object.fromEntries(items.map(item => [item.key, item]))

export default {
  version: pkg.version,
  platformVersion: zapier.version,
  flags: { cleanInputData: false },
  authentication,
  beforeRequest: [authorize],
  afterResponse: [explainErrors],
  triggers: byKey([newReview, newMessage, newSponsorInquiry, newEpisode, newChartHigh, podcastList, reviewList, messageList, inquiryList]),
  searches: byKey([findPodcast, findReview, findEpisode, findRatings]),
  creates: byKey([addReviewTags, addMessageTags, addSearchTerm, createSponsorLink, updateSponsorInquiryStatus]),
}
