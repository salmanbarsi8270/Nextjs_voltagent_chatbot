"use client";

import { useFormState, useFormStatus } from "react-dom";
import { calculate } from "@/app/actions";
import { Calculator, Loader2 } from "lucide-react";

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button type="submit" disabled={pending} className={`w-full py-3 rounded-xl shadow-lg transition-transform font-semibold  ${pending ? "bg-gray-500 cursor-not-allowed" : "bg-gradient-to-r from-purple-600 to-blue-500 hover:scale-105 active:scale-95 text-white"}`}>
      {pending ? (
        <div className="flex items-center justify-center space-x-2">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span>Calculating...</span>
        </div>
      ) : (
        "Calculate"
      )}
    </button>
  );
}

export default function ServerActionExample() {
  const [result, formAction] = useFormState(calculate, null);

  return (
    <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-gray-900 via-purple-900 to-gray-800 p-6">
      <div className="w-full max-w-md bg-white/10 backdrop-blur-lg border border-white/20  shadow-2xl rounded-2xl p-8 animate-fade-in">
        
        {/* Header */}
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-3 bg-purple-600/30 rounded-xl">
            <Calculator className="w-6 h-6 text-purple-300" />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-wide">
            Smart Calculator
          </h1>
        </div>

        {/* Form */}
        <form action={formAction} className="space-y-4">
          <input name="expression" placeholder="Type e.g. (5 + 3) * 2" className="w-full p-3 rounded-xl bg-white/20 border border-white/30 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-400" />

          <SubmitButton />
        </form>

        {/* Result Display */}
        {result && (
          <div className="mt-6 p-4 bg-black/30 rounded-xl border border-white/20 text-center">
            <p className="text-purple-300 text-lg font-semibold">
              Result: {result}
            </p>
          </div>
        )}

        {/* Footer */}
        <p className="text-gray-300 text-sm text-center mt-4">
          Uses <span className="font-semibold text-purple-300">Server Actions</span>
        </p>
      </div>
    </div>
  );
}
