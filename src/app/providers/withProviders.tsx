import { StrictMode, type ReactNode } from 'react'

export const withProviders = (component: ReactNode) => {
  return <StrictMode>{component}</StrictMode>
}
