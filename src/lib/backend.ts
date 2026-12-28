import { createClient } from '@aws-amplifygen3/backend-client-js'

export function isBackendConfigured(): boolean {
  return Boolean(
    import.meta.env.AMPLIFY_BACKEND_URL &&
      import.meta.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY,
  )
}

let client: ReturnType<typeof createClient> | undefined

export function backend() {
  if (!client) {
    const url = import.meta.env.AMPLIFY_BACKEND_URL
    const key = import.meta.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY

    if (!url || !key) {
      throw new Error(
        'This build is missing the Amplify backend URL or publishable key.',
      )
    }

    client = createClient(url, key)
  }

  return client
}
