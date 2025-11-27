import React from 'react'

const Header = ({setSidebarOpen, isLoading, sidebarOpen}:any) => {
  return (
    <div className="bg-black/30 backdrop-blur-xl border-b border-white/20 p-4 shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button className="hidden lg:block p-2 hover:bg-white/10 rounded-lg transition-all duration-200" onClick={() => setSidebarOpen(!sidebarOpen)} >
              <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <div>
              <h1 className="text-2xl font-bold text-white tracking-tight">Neural Assistant</h1>
              <div className="flex items-center space-x-2">
                <div className="relative">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                  <div className="absolute inset-0 w-2 h-2 bg-green-400 rounded-full animate-ping"></div>
                </div>
                <p className="text-gray-300 text-sm">{isLoading ? "Thinking..." : "Online"}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
  )
}

export default Header
