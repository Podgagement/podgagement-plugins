/** Splits a full name, because many apps need first and last names separately. */
export function splitName(name) {
  const [first, ...rest] = name?.trim().split(/\s+/) ?? []
  return { name: name?.trim() || null, first_name: first || null, last_name: rest.join(' ') || null }
}
