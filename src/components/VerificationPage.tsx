import React, { useState } from "react";
import { motion } from "motion/react";
import * as Icons from "lucide-react";

interface VerificationPageProps {
  isSystemDark: boolean;
  email: string;
  onSuccess: () => void;
}

export default function VerificationPage({ isSystemDark, email, onSuccess }: VerificationPageProps) {
  const [isVerified, setIsVerified] = useState(false);
  const [isSimulating, setIsSimulating] = useState(false);

  const simulateVerification = () => {
    setIsSimulating(true);
    setTimeout(() => {
      setIsVerified(true);
      setIsSimulating(false);
    }, 1500);
  };

  return (
    <div 
      id="verification-page-container" 
      className={`min-h-screen w-full flex items-start justify-center p-6 pt-16 sm:pt-24 antialiased font-sans relative transition-colors duration-300 ${
        isSystemDark ? "bg-[#000000] text-white" : "bg-white text-zinc-950"
      }`}
    >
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

        {/* Content Section */}
        <div className="w-full mt-2.5 text-center space-y-6">
          {!isVerified ? (
            <div className="space-y-6">
              <div className="space-y-2">
                <h2 className={`text-2xl sm:text-3xl font-extrabold tracking-tight transition-colors duration-300 ${
                  isSystemDark ? "text-white" : "text-black"
                }`}>
                  Verify your email
                </h2>
                <p className={`text-xs px-2 transition-colors duration-300 ${
                  isSystemDark ? "text-zinc-500" : "text-zinc-400"
                }`}>
                  An email has been sent to <span className="font-semibold text-zinc-900 dark:text-white">{email}</span>. Please click the verification link inside the email to secure and verify your account.
                </p>
              </div>

              {/* Simulation Helper */}
              <div className={`p-4 rounded-2xl border ${
                isSystemDark ? "bg-zinc-950 border-zinc-900" : "bg-zinc-50 border-zinc-100"
              }`}>
                <p className="text-[10px] font-mono mb-2 text-zinc-500 uppercase tracking-wider">
                  Developer Sandbox Simulator
                </p>
                <button
                  type="button"
                  onClick={simulateVerification}
                  disabled={isSimulating}
                  id="btn-simulate-email-verification"
                  className={`px-4 py-2 w-full text-[11px] font-bold font-sans rounded-full transition-all flex items-center justify-center gap-1 cursor-pointer active:scale-95 ${
                    isSystemDark 
                      ? "bg-zinc-900 text-white hover:bg-zinc-800" 
                      : "bg-white border border-zinc-200 text-zinc-900 hover:bg-zinc-100"
                  }`}
                >
                  {isSimulating ? (
                    <>
                      <Icons.Loader2 className="w-3.5 h-3.5 animate-spin" />
                      Simulating Link Click...
                    </>
                  ) : (
                    <>
                      <Icons.ExternalLink className="w-3.5 h-3.5" />
                      Simulate Verification Link Click
                    </>
                  )}
                </button>
              </div>
            </div>
          ) : (
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="space-y-6"
            >
              <div className="flex flex-col items-center justify-center space-y-2">
                <div className="w-12 h-12 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500 mb-2">
                  <Icons.CheckCircle className="w-8 h-8" />
                </div>
                <h2 className={`text-2xl sm:text-3xl font-extrabold tracking-tight transition-colors duration-300 ${
                  isSystemDark ? "text-white" : "text-black"
                }`}>
                  Account Verified!
                </h2>
                <p className={`text-xs transition-colors duration-300 ${
                  isSystemDark ? "text-zinc-500" : "text-zinc-400"
                }`}>
                  Your email has been successfully checked and verified.
                </p>
              </div>

              {/* Continue to Home */}
              <button
                type="button"
                onClick={onSuccess}
                id="btn-verified-continue-home"
                className={`w-full h-10 font-bold font-sans rounded-full text-xs sm:text-xs flex items-center justify-center transition-all cursor-pointer shadow-md active:scale-[0.98] ${
                  isSystemDark 
                    ? "bg-white text-black hover:bg-zinc-100" 
                    : "bg-black text-white hover:bg-zinc-900"
                }`}
              >
                <span>Continue to Home</span>
              </button>
            </motion.div>
          )}
        </div>

      </div>
    </div>
  );
}
