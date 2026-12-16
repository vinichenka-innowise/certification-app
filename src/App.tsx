import './App.css'
import { SessionsWorkspace } from './sessions/SessionsWorkspace.tsx'

function App() {
  return (
    <main className="workspace">
      <h1>Training Sessions</h1>
      <SessionsWorkspace />
    </main>
  )
}

export default App
