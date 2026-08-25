import { HeadContent, Scripts, createRootRoute, useRouter } from '@tanstack/react-router'
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools'
import { TanStackDevtools } from '@tanstack/react-devtools'
import { TooltipProvider } from '../components/ui/tooltip'

import appCss from '../styles.css?url'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      {
        charSet: 'utf-8',
      },
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1',
      },
      {
        title: 'OpenCut rewrite | beta.opencut.app',
      },
    ],
    links: [
      {
        rel: 'icon',
        href: '/favicon.ico',
        type: 'image/x-icon',
      },
      {
        rel: 'preconnect',
        href: 'https://fonts.googleapis.com',
      },
      {
        rel: 'preconnect',
        href: 'https://fonts.gstatic.com',
        crossOrigin: 'anonymous',
      },
      {
        rel: 'stylesheet',
        href: 'https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400..900&display=swap',
      },
      {
        rel: 'stylesheet',
        href: appCss,
      },
    ],
  }),
  shellComponent: RootDocument,
})

// Loads hydration scripts after first paint instead of letting them compete
// with render-critical resources. The page is fully server-rendered, so
// delaying hydration until the load event does not delay visible content.
function deferManifestScripts(router: ReturnType<typeof useRouter>) {
  const routes = router.ssr?.manifest?.routes
  if (!routes) return
  for (const route of Object.values(routes)) {
    if (route?.preloads?.length) route.preloads = []
    for (const script of route?.scripts ?? []) {
      const attrs = script.attrs as Record<string, unknown> | undefined
      const src = attrs?.src
      if (attrs && typeof src === 'string') {
        delete attrs.src
        delete attrs.async
        delete attrs.type
        ;(script as { children?: string }).children =
          `(function(){var l=function(){setTimeout(function(){var t=document.createElement('script');t.type='module';t.src=${JSON.stringify(src)};document.body.appendChild(t)},0)};document.readyState==='complete'?l():addEventListener('load',l)})()`
      }
    }
  }
}

function RootDocument({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  if (router.isServer) deferManifestScripts(router)
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        <TooltipProvider>
          {children}
        </TooltipProvider>
        <TanStackDevtools
          config={{
            position: 'bottom-right',
          }}
          plugins={[
            {
              name: 'Tanstack Router',
              render: <TanStackRouterDevtoolsPanel />,
            },
          ]}
        />
        <Scripts />
      </body>
    </html>
  )
}
