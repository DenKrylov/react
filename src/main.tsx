import { createRoot } from 'react-dom/client'
import { withProviders } from './app/providers'
import { App } from './app'
import './app/styles/index.css'

const rootElement = document.getElementById('root')

if (!rootElement) {
  throw new Error('Root element not found')
}

const root = createRoot(rootElement)

root.render(withProviders(<App />))
