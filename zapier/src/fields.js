export const PLATFORMS = {
  applepodcasts: 'Apple Podcasts',
  spotify: 'Spotify',
  lovethepodcast: 'LovethePodcast.com',
  goodpods: 'Goodpods',
  podchaser: 'Podchaser',
  castbox: 'Castbox',
  stitcher: 'Stitcher',
  podpage: 'Podpage',
}

export const REVIEW_TAGS = {
  check: 'Check',
  star: 'Star',
  like: 'Like',
  dislike: 'Dislike',
  save: 'Save',
  social: 'Social',
  embed: 'Embed',
  sponsor: 'Sponsor kit',
}
const { check, star, like, dislike } = REVIEW_TAGS
export const MESSAGE_TAGS = { check, star, like, dislike }

export const podcastField = {
  key: 'podcast',
  label: 'Podcast',
  type: 'string',
  required: true,
  dynamic: 'podcast_list.id.label',
  search: 'find_podcast.id',
}

export const reviewPlatformField = {
  key: 'platform',
  label: 'Platform',
  type: 'string',
  // Spotify has only star totals, Stitcher has closed, and the API can't filter by Castbox.
  choices: Object.fromEntries(Object.entries(PLATFORMS).filter(([key]) => !['spotify', 'stitcher', 'castbox'].includes(key))),
  helpText: 'Leave blank for every platform.',
}

export const ratingField = {
  key: 'rating',
  label: 'Star ratings',
  type: 'integer',
  list: true,
  choices: { 5: '5 stars', 4: '4 stars', 3: '3 stars', 2: '2 stars', 1: '1 star' },
  helpText: 'Choose one or more. Leave blank for any rating.',
}

export const writtenOnlyField = {
  key: 'written_only',
  label: 'Only reviews with text',
  type: 'boolean',
  helpText: 'Skips star ratings that have no title or text.',
}

const countryNames = new Intl.DisplayNames(['en'], { type: 'region' })
// Every country with an Apple Podcasts or Spotify chart.
const COUNTRIES = `
  AE AF AG AI AL AM AO AR AT AU AZ BA BB BE BF BG BH BJ BM BN BO BR BS BT BW BY BZ CA CD CG
  CH CI CL CM CN CO CR CV CY CZ DE DK DM DO DZ EC EE EG ES FI FJ FM FR GA GB GD GE GH GM GR
  GT GW GY HK HN HR HU ID IE IL IN IQ IS IT JM JO JP KE KG KH KN KR KW KY KZ LA LB LC LK LR
  LT LU LV LY MA MD ME MG MK ML MM MN MO MR MS MT MU MV MW MX MY MZ NA NE NG NI NL NO NP NR
  NZ OM PA PE PG PH PK PL PT PW PY QA RO RS RU RW SA SB SC SE SG SI SK SL SN SR ST SV SZ TC
  TD TH TJ TM TN TO TR TT TW TZ UA UG US UY UZ VC VE VG VN VU XK YE ZA ZM ZW
`
  .trim()
  .split(/\s+/)
  .map(code => [code.toLowerCase(), countryNames.of(code)])
  .sort((a, b) => a[1].localeCompare(b[1]))

export const countryField = {
  key: 'country',
  label: 'Country',
  type: 'string',
  choices: Object.fromEntries(COUNTRIES),
  helpText: 'Leave blank for every country.',
}

export const podcastOutputs = [
  { key: 'podcast_title', label: 'Podcast' },
  { key: 'podcast_id', label: 'Podcast ID' },
]

/** Zapier sends a checkbox as true, 'true', or 'yes' depending on where it was set. */
export const isChecked = value => [true, 'true', 'yes', '1', 1].includes(value)

/** List fields can come as a list, or as one value or a comma-separated text from another step. */
export const toList = value =>
  [value ?? []].flat().flatMap(item => String(item).split(',')).map(item => item.trim()).filter(Boolean)
