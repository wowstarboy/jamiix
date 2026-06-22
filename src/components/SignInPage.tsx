import React, { useState } from "react";
import { motion } from "motion/react";
import * as Icons from "lucide-react";

interface SignInPageProps {
  isSystemDark: boolean;
  onBack: () => void;
  onForgotPassword: () => void;
  onSubmit: (identity: string) => void;
}

export default function SignInPage({ isSystemDark, onBack, onForgotPassword, onSubmit }: SignInPageProps) {
  const [identity, setIdentity] = useState("");
  const [password, setPassword] = useState("");
  const [errorError, setErrorError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!identity.trim()) {
      setErrorError("Please enter your email or username.");
      return;
    }
    if (!password) {
      setErrorError("Please enter your password.");
      return;
    }
    setErrorError("");
    onSubmit(identity.trim());
  };

  return (
    <div 
      id="signin-page-container" 
      className={`min-h-screen w-full flex items-start justify-center p-6 pt-16 sm:pt-24 antialiased font-sans relative transition-colors duration-300 ${
        isSystemDark ? "bg-[#000000] text-white" : "bg-white text-zinc-950"
      }`}
    >
      {/* Top Left Back Button */}
      <button
        type="button"
        id="btn-back-to-landing"
        onClick={onBack}
        className={`absolute top-6 left-6 p-2 rounded-full transition-all cursor-pointer hover:scale-105 active:scale-95 ${
          isSystemDark 
            ? "text-zinc-400 hover:text-white hover:bg-zinc-900" 
            : "text-zinc-600 hover:text-black hover:bg-zinc-100"
        }`}
        title="Back"
      >
        <Icons.ArrowLeft className="w-5 h-5" />
      </button>

      {/* Main Container Card */}
      <div className="w-full max-w-sm flex flex-col items-center">
        
        {/* Top Center Spinning logo */}
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, type: "spring" }}
          className={`w-[76px] h-[76px] flex items-center justify-center transition-colors duration-300 ${
            isSystemDark ? "text-white" : "text-black"
          }`}
        >
          <motion.div
            animate={{ rotate: [0, 360, 360] }}
            transition={{
              duration: 5,
              ease: "linear",
              times: [0, 0.4, 1],
              repeat: Infinity
            }}
            className="flex items-center justify-center"
          >
            <svg xmlns="http://www.w3.org/2000/svg" id="Bold" viewBox="0 0 24 24" className="w-[42px] h-[42px] fill-current">
              <path d="M20.463,7.713l-9.1-6.677A5.317,5.317,0,0,0,2.9,5.323V18.677a5.311,5.311,0,0,0,8.46,4.287l9.105-6.677a5.315,5.315,0,0,0,0-8.574Zm-1.774,6.155-9.1,6.677A2.317,2.317,0,0,1,5.9,18.677V5.323a2.276,2.276,0,0,1,1.27-2.066A2.328,2.328,0,0,1,8.223,3a2.3,2.3,0,0,1,1.362.455l9.1,6.677a2.316,2.316,0,0,1,0,3.736Z"/>
            </svg>
          </motion.div>
        </motion.div>

        {/* Content Section (Gap is about 10px / mt-[10px]) */}
        <div className="w-full mt-2.5 text-center space-y-4">
          <div className="text-center">
            <h2 className={`text-2xl sm:text-3xl font-extrabold tracking-tight transition-colors duration-300 ${
              isSystemDark ? "text-white" : "text-black"
            }`}>
              Welcome back
            </h2>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4 text-left">
            <div className="space-y-3">
              <div className="space-y-1">
                <input
                  type="text"
                  placeholder="Email or Username"
                  value={identity}
                  onChange={(e) => setIdentity(e.target.value)}
                  id="signin-identity-input"
                  className={`w-full px-4 py-3 bg-transparent border border-transparent rounded-xl text-sm font-sans placeholder-zinc-500 transition-all duration-200 outline-none ring-0 ${
                    isSystemDark 
                      ? "bg-zinc-950 text-white focus:border-white" 
                      : "bg-zinc-50 text-black focus:border-black"
                  }`}
                />
              </div>

              <div className="space-y-1">
                <input
                  type="password"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  id="signin-password-input"
                  className={`w-full px-4 py-3 bg-transparent border border-transparent rounded-xl text-sm font-sans placeholder-zinc-500 transition-all duration-200 outline-none ring-0 ${
                    isSystemDark 
                      ? "bg-zinc-950 text-white focus:border-white" 
                      : "bg-zinc-50 text-black focus:border-black"
                  }`}
                />
              </div>

              {errorError && (
                <p className="text-red-500 text-[11px] font-medium font-sans px-1 animate-pulse">
                  {errorError}
                </p>
              )}
            </div>

            {/* Forgot Password Link */}
            <div className="flex justify-end px-1">
              <button
                type="button"
                id="btn-goto-forgot-password"
                onClick={onForgotPassword}
                className={`text-[11px] font-semibold transition-colors cursor-pointer hover:underline ${
                  isSystemDark ? "text-zinc-400 hover:text-white" : "text-zinc-500 hover:text-black"
                }`}
              >
                Forgot your password?
              </button>
            </div>

            {/* Log In Button */}
            <button
              type="submit"
              id="signin-submit-btn"
              className={`w-full h-10 font-bold font-sans rounded-full text-xs sm:text-xs flex items-center justify-center transition-all cursor-pointer shadow-md active:scale-[0.98] ${
                isSystemDark 
                  ? "bg-white text-black hover:bg-zinc-100" 
                  : "bg-black text-white hover:bg-zinc-900"
              }`}
            >
              <span>Log In</span>
            </button>
          </form>
        </div>

      </div>
    </div>
  );
}
