import { ROLE_IDS } from '../src/core/roles/roleIds.ts'

const REQUIRED_ROLE_FIELDS = ['name', 'short', 'skill', 'win']
const OPTIONAL_ROLE_FIELDS = ['when', 'limit', 'wake', 'sleep']
const OPTION_IDS = [
  'witch_sees_victim', 'wasted_save_uses_potion', 'witch_two_potions', 'guard_self',
  'seer_sees_neutral', 'reveal_role_on_death', 'announce_saboteur',
]
const SHORT_MAX_LENGTH = 90

type Fields = Record<string, unknown>

export function validateContent(file: string, data: unknown): string[] {
  if (!isFields(data)) return ['file must contain a map of keys']
  if (file === 'roles.yaml') return validateRoles(data)
  return findNonText(data, '')
}

function validateRoles(roles: Fields): string[] {
  const known: ReadonlySet<string> = new Set(ROLE_IDS)
  const missing = ROLE_IDS.filter((id) => !(id in roles)).map((id) => `${id}: role is missing`)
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
    if (!OPTION_IDS.includes(option)) return [`${path}: unknown rule option`]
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
