import { format } from '../content/format.ts'
import { uiText } from '../content/ui.ts'
import { platform } from '#platform'

declare global {
  const __APP_VERSION__: string
}

const REPOSITORY_URL = 'https://github.com/Grizmo2610/WereWolfSupportTool'
const WEBSITE_URL = 'https://werewolfsupporttool.pages.dev'

export function ProjectLinks() {
  const { links } = uiText
  const items = [
    { label: links.source, url: REPOSITORY_URL },
    { label: links.report_bug, url: `${REPOSITORY_URL}/issues/new?template=bug-report.yml` },
    { label: links.request_feature, url: `${REPOSITORY_URL}/issues/new?template=feature-request.yml` },
    ...(platform.isApp ? [{ label: links.website, url: WEBSITE_URL }] : []),
  ]

  return (
    <footer className="home-links">
      <ul className="flex flex-wrap justify-center gap-x-1">
        {items.map(({ label, url }) => (
          <li key={url}>
            <a
              className="inline-flex min-h-12 items-center px-2 text-sm text-text underline underline-offset-4 hover:no-underline"
              href={url}
              target="_blank"
              rel="noreferrer"
            >
              {label}
            </a>
          </li>
        ))}
        <li className="flex min-h-12 items-center px-2 text-sm whitespace-nowrap text-text">
          {format(links.version, { version: __APP_VERSION__ })}
        </li>
      </ul>
    </footer>
  )
}
