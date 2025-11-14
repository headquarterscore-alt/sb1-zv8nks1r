import { ChevronDown, Eye } from 'lucide-react';
import { useState } from 'react';

export default function Navbar() {
  const [serverDropdownOpen, setServerDropdownOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-60 right-0 h-16 bg-[#2a2a3c] border-b border-[#3a3a4c] z-10">
      <div className="h-full px-6 flex items-center justify-between">
        <div className="relative">
          <button
            onClick={() => setServerDropdownOpen(!serverDropdownOpen)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1e1e2f] hover:bg-[#3a3a4c] transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-[#4f46e5] flex items-center justify-center">
              <span className="text-white font-semibold text-sm">CB</span>
            </div>
            <span className="text-[#EAEAEA] font-medium">CoreBot Server</span>
            <ChevronDown className="w-4 h-4 text-[#A0A0B0]" />
          </button>

          {serverDropdownOpen && (
            <div className="absolute top-full mt-2 w-64 bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] shadow-lg">
              <div className="p-2">
                <div className="px-3 py-2 hover:bg-[#3a3a4c] rounded cursor-pointer transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-[#4f46e5] flex items-center justify-center">
                      <span className="text-white font-semibold text-sm">CB</span>
                    </div>
                    <div>
                      <p className="text-[#EAEAEA] font-medium text-sm">CoreBot Server</p>
                      <p className="text-[#A0A0B0] text-xs">Advanced matchmaking</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600/20 border border-blue-600/30">
          <Eye className="w-4 h-4 text-blue-400" />
          <span className="text-blue-400 text-sm font-medium">Preview Mode</span>
        </div>
      </div>
    </nav>
  );
}
