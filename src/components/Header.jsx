import { NavLink } from 'react-router-dom'
import { ChartNoAxesCombined } from 'lucide-react'

const Header = () => {
  const viewList = ['Dashboard', 'Leaderboard', 'Responses', 'Admin']

  return (
    <div className="bg-white shadow-sm sticky top-0 inset-0">
      <header className="flex items-center max-w-7xl mx-auto py-3 px-7">
        <a className="cursor-pointer flex items-center" href="">
          <ChartNoAxesCombined className="text-blue-600 mr-2" />
          <span className="font-bold text-lg text-gray-900">Pulse Check</span>
        </a>
        <nav className="ml-auto">
          <ol className="flex bg-neutral-100 p-1 rounded-md space-x-1">
            {viewList.map((view, index) => {
              return (
                <li key={view}>
                  <NavLink
                    to={`${index === 0 ? '' : view.toLowerCase()}`}
                    className={({ isActive }) => {
                      const className =
                        'block font-medium text-sm rounded-sm py-2 px-4 cursor-pointer transition-colors'
                      return  isActive
                        ? `${className} bg-white shadow-sm text-blue-600`
                        : `${className} text-neutral-500 hover:text-stone-700 `
                    }}
                  >
                    {view}
                  </NavLink>
                </li>
              )
            })}
          </ol>
        </nav>
      </header>
    </div>
  )
}

export default Header
