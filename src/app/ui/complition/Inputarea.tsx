import React from 'react'

const Inputarea = ({isLoading, onSend, setInput, input, handleInputChange}:any) => {
  return (
    <div className="p-6 backdrop-blur-xl">
            <form onSubmit={(e) => {e.preventDefault();
            if (isLoading) {
                stop();
                return;
            }
            onSend(e);
            setInput("");}} className="max-w-4xl mx-auto flex space-x-4">
              <input type="text" value={input} onChange={handleInputChange} placeholder="Message Neural Assistant..." disabled={isLoading} className="flex-1 bg-white/10 border border-white/20 text-white rounded-2xl p-4 px-6 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all duration-300 placeholder-gray-400 backdrop-blur-sm"/>

              <button type="submit" className="bg-linear-to-r from-blue-600 via-purple-600 to-pink-600 text-white rounded-2xl p-4 px-8 shadow-2xl disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105 active:scale-95 transition-all duration-300 font-semibold">
                {isLoading ? (
                  <span className="flex items-center space-x-2">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" className="w-6 h-6 mr-2">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                    <path stroke-linecap="round" stroke-linejoin="round" d="M9 9.563C9 9.252 9.252 9 9.563 9h4.874c.311 0 .563.252.563.563v4.874c0 .311-.252.563-.563.563H9.564A.562.562 0 0 1 9 14.437V9.564Z" />
                  </svg>
                  Stop
                  </span>) : "Send"}
              </button>
            </form>
          </div>
  )
}

export default Inputarea
