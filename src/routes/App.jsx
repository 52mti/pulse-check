import { Outlet } from 'react-router-dom'
import Header from '../components/Header'


const App = () => {
  return (
    <main className="bg-neutral-50 h-screen font-sans overflow-y-auto">
      <Header />
      <div className="py-6 px-7 max-w-7xl mx-auto">
        <Outlet />
      </div>
    </main>
  )
}

export default App
