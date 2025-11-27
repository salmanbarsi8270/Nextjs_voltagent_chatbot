import React from 'react'

const Slider = ({setSidebarOpen, sidebarOpen}:any) => {
  return (
    <div className={`fixed lg:relative z-30 h-full bg-black/30 backdrop-blur-xl border-r border-white/20 transition-all duration-300 ease-in-out ${ sidebarOpen ? 'translate-x-0 w-80' : '-translate-x-full lg:translate-x-0 lg:w-0 lg:border-r-0' }`}>
          <div className={`p-6 h-full overflow-hidden transition-opacity duration-300 ${sidebarOpen ? 'opacity-100' : 'opacity-0 lg:opacity-0'}`}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-gray-400 text-sm font-semibold tracking-wider">RECENT CHATS</h3>
              <button  onClick={() => setSidebarOpen(false)} className="lg:hidden p-1 hover:bg-white/10 rounded-lg transition-all duration-200" >
                <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            {[1, 2, 3].map((item, idx) => (
              <button  key={item}  className="w-full text-left p-4 bg-white/5 hover:bg-white/10 rounded-xl transition-all duration-200 mb-3 group transform hover:scale-105 hover:shadow-lg" style={{ animationDelay: `${idx * 0.1}s` }} >
                <p className="text-white text-sm truncate group-hover:text-purple-300 transition-colors">
                  Creative writing project discussion...
                </p>
                <p className="text-gray-400 text-xs mt-1">{item} hours ago</p>
              </button>
            ))}
          </div>
        </div>
  )
}

export default Slider
