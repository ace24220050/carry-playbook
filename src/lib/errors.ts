type ErrorShape = {
  code?: string
  status?: number
  message?: string
}

function shapeOf(value: unknown): ErrorShape {
  if (value && typeof value === 'object') {
    return value as ErrorShape
  }

  return {}
}

export function authErrorMessage(value: unknown): string {
  const shape = shapeOf(value)

  switch (shape.code) {
    case 'USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL':
      return 'That email already has an account. Sign in instead.'
    case 'INVALID_EMAIL_OR_PASSWORD':
      return 'That email and password do not match.'
    case 'PASSWORD_TOO_SHORT':
      return 'Use at least 8 characters for your password.'
    case 'EMAIL_PASSWORD_SIGN_UP_DISABLED':
      return 'New password accounts are not enabled on this build.'
    case 'EMAIL_PASSWORD_DISABLED':
      return 'Password sign-in is not enabled on this build.'
    case 'INVALID_EMAIL':
      return 'Enter a valid email address.'
    case 'over_request_rate_limit':
      return 'Too many attempts. Wait a minute, then try again.'
    default:
      break
  }

  if (shape.status === 0) {
    return "We couldn't reach the server. Check your connection and try again."
  }

  return 'Something went wrong while signing you in. Please try again.'
}

export function friendlyError(value: unknown, fallback: string): string {
  if (value instanceof Error && value.message) {
    if (/failed to fetch|networkerror|load failed/i.test(value.message)) {
      return "We couldn't reach the server. Check your connection and try again."
    }
    return value.message
  }

  const shape = shapeOf(value)

  switch (shape.code) {
    case 'PGRST205':
      return 'The database is still being prepared. Wait a moment and try again.'
    case 'PGRST202':
      return 'That action is not available yet. Refresh and try again.'
    case '42501':
      return 'You do not have permission to do that.'
    case 'WRITE_CONFLICT':
      return 'That change conflicts with something else. Refresh and try again.'
    case 'DB_UNAVAILABLE': {
      return 'The database is waking up. Wait a moment and try again.'
    }
    default:
      break
  }

  return fallback
}
