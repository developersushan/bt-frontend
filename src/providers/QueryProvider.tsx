// In Next.js, this file would be called: app/providers.tsx
'use client'

// Since QueryClientProvider relies on useContext under the hood, we have to put 'use client' on top
import {
  environmentManager,
  MutationCache,
  QueryCache,
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query'
import { reportIfSessionEnded } from '@/lib/useSessionStore'
import AppError from '@/helpers/AppError'

const MAX_QUERY_RETRIES = 3

/**
 * Client errors (4xx: unauthenticated, forbidden, validation, not found)
 * will not succeed on retry. Retrying a rejected session would also send the
 * retries without a token (the cookie is already deleted) and hide the
 * original `unauthenticated` error from the session handling.
 */
const shouldRetry = (failureCount: number, error: unknown) => {
  if (error instanceof AppError && error.statusCode >= 400 && error.statusCode < 500) {
    return false
  }
  return failureCount < MAX_QUERY_RETRIES
}

function makeQueryClient() {
  return new QueryClient({
    // Any query/mutation whose token was rejected by the backend ends the
    // session globally (see SessionWatcher). Mutations usually return a
    // failed ActionResult instead of throwing, so both paths are checked.
    queryCache: new QueryCache({
      onError: reportIfSessionEnded,
    }),
    mutationCache: new MutationCache({
      onError: reportIfSessionEnded,
      onSuccess: reportIfSessionEnded,
    }),
    defaultOptions: {
      queries: {
        // With SSR, we usually want to set some default staleTime
        // above 0 to avoid refetching immediately on the client
        staleTime: 60 * 1000,
        retry: shouldRetry,
      },
    },
  })
}

let browserQueryClient: QueryClient | undefined = undefined

function getQueryClient() {
  if (environmentManager.isServer()) {
    // Server: always make a new query client
    return makeQueryClient()
  } else {
    // Browser: make a new query client if we don't already have one
    // This is very important, so we don't re-make a new client if React
    // suspends during the initial render. This may not be needed if we
    // have a suspense boundary BELOW the creation of the query client
    if (!browserQueryClient) browserQueryClient = makeQueryClient()
    return browserQueryClient
  }
}

export default function QueryProviders({ children }: { children: React.ReactNode }) {
  // NOTE: Avoid useState when initializing the query client if you don't
  //       have a suspense boundary between this and the code that may
  //       suspend because React will throw away the client on the initial
  //       render if it suspends and there is no boundary
  const queryClient = getQueryClient()

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
}
