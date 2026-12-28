import { CONTENT_SCHEMAS } from '../src/content/schema.ts'
import { RULE_OPTION_IDS } from '../src/core/options.ts'
import { ROLE_IDS } from '../src/core/roles/roleIds.ts'

const REQUIRED_ROLE_FIELDS = ['name', 'short', 'skill', 'win']
const OPTIONAL_ROLE_FIELDS = ['when', 'limit', 'wake', 'sleep', 'wake_first', 'sleep_first']
const SHORT_MAX_LENGTH = 90

type Fields = Record<string, unknown>

export function validateContent(file: string, data: unknown): string[] {
  if (!isFields(data)) return ['file must contain a map of keys']
  if (file === 'roles.yaml') return validateRoles(data)
  const schema = CONTENT_SCHEMAS[file]
  return schema ? validateKeys(schema, data) : findNonText(data, '')
}

function validateKeys(schema: Record<string, readonly string[]>, data: Fields): string[] {
  const expected = Object.entries(schema).flatMap(([section, keys]) => keys.map((key) => `${section}.${key}`))
  const actual = Object.entries(data).flatMap(([section, keys]) =>
    isFields(keys) ? Object.keys(keys).map((key) => `${section}.${key}`) : [section],
  )
  const missing = expected.filter((path) => !actual.includes(path)).map((path) => `${path}: missing`)
  const unknown = actual.filter((path) => !expected.includes(path)).map((path) => `${path}: unknown key`)
  return [...missing, ...unknown, ...findNonText(data, '')]
}

function validateRoles(roles: Fields): string[] {
  const cardIds = [...ROLE_IDS, 'couple']
  const known: ReadonlySet<string> = new Set(cardIds)
  const missing = cardIds.filter((id) => !(id in roles)).map((id) => `${id}: role is missing`)
  const unknown = Object.keys(roles).filter((id) => !known.has(id)).map((id) => `${id}: unknown role`)
  return [...missing, ...unknown, ...Object.entries(roles).flatMap(([id, role]) => validateRole(id, role))]
}

function validateRole(id: string, role: unknown): string[] {
  if (!isFields(role)) return [`${id}: must be a map of fields`]
  const problems: string[] = []
  const allowed = [...REQUIRED_ROLE_FIELDS, ...OPTIONAL_ROLE_FIELDS, 'options']

  for (const field of REQUIRED_ROLE_FIELDS) {
    if (!(field in role)) problems.push(`${id}.${field}: missing`)
  }
  for (const [field, value] of Object.entries(role)) {
    if (!allowed.includes(field)) problems.push(`${id}.${field}: unknown field`)
    else if (field === 'options') problems.push(...validateOptions(id, value))
    else if (!isText(value)) problems.push(`${id}.${field}: must be non-empty text`)
  }
  if (isText(role.short) && role.short.length > SHORT_MAX_LENGTH) {
    problems.push(`${id}.short: longer than ${SHORT_MAX_LENGTH} characters`)
  }
  if ('wake' in role !== 'sleep' in role) problems.push(`${id}: wake and sleep must come together`)
  return problems
}

function validateOptions(id: string, options: unknown): string[] {
  if (!isFields(options)) return [`${id}.options: must be a map`]
  return Object.entries(options).flatMap(([option, text]) => {
    const path = `${id}.options.${option}`
    if (!RULE_OPTION_IDS.some((id) => id === option)) return [`${path}: unknown rule option`]
    return isFields(text) && isText(text.on) && isText(text.off) ? [] : [`${path}: needs on and off text`]
  })
}

function findNonText(value: unknown, path: string): string[] {
  if (isFields(value)) {
    return Object.entries(value).flatMap(([key, child]) => findNonText(child, path ? `${path}.${key}` : key))
  }
  return isText(value) ? [] : [`${path}: must be non-empty text`]
}

function isFields(value: unknown): value is Fields {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isText(value: unknown): value is string {
  return typeof value === 'string' && value.trim() !== ''
}
