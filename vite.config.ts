import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// The two values below are public: the backend URL and the publishable key.
// Amplify injects them into the build; `loadEnv` lets a local dev server read
// them from the ignored `.env.local` file instead.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [react()],
    define: {
      'import.meta.env.AMPLIFY_BACKEND_URL': JSON.stringify(
        process.env.AMPLIFY_BACKEND_URL ?? env.AMPLIFY_BACKEND_URL ?? '',
      ),
      'import.meta.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY': JSON.stringify(
        process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY ??
          env.AMPLIFY_BACKEND_PUBLISHABLE_KEY ??
          '',
      ),
    },
  }
})
