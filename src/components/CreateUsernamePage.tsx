import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import * as Icons from "lucide-react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../lib/firebase";

interface CreateUsernameProps {
  isSystemDark: boolean;
  displayName: string;
  onBack: () => void;
  onSuccess: (username: string) => void;
}

export default function CreateUsernamePage({ isSystemDark, displayName, onBack, onSuccess }: CreateUsernameProps) {
  const [username, setUsername] = useState("");
  const [errorError, setErrorError] = useState("");
  const [isChecking, setIsChecking] = useState(false);
  const [isAvailable, setIsAvailable] = useState<boolean | null>(null);

  // Generate 10 suggested usernames based on displayName
  const suggestions = React.useMemo(() => {
    const clean = displayName.toLowerCase().trim().replace(/[^a-z0-9]/g, "");
    const base = clean || "member";
    return [
      `@${base}`,
      `@${base}_club`,
      `@${base}_jamii`,
      `@real_${base}`,
      `@the_${base}`,
      `@${base}1`,
      `@${base}2`,
      `@${base}2026`,
      `@${base}_space`,
      `@${base}_member`
    ];
  }, [displayName]);

  // Set the first suggestion as the default input value
  useEffect(() => {
    if (suggestions.length > 0 && !username) {
      setUsername(suggestions[0]);
    }
  }, [suggestions]);

  // Real-time Firestore check
  useEffect(() => {
    const cleanVal = username.trim();
    if (!cleanVal || cleanVal === "@") {
      setIsAvailable(null);
      return;
    }

    const checkName = cleanVal.startsWith("@") ? cleanVal : `@${cleanVal}`;
    const key = checkName.replace("@", "");

    setIsChecking(true);
    const delayDebounce = setTimeout(async () => {
      try {
        const docRef = doc(db, "usernames", key);
        const docSnap = await getDoc(docRef);
        setIsAvailable(!docSnap.exists());
      } catch (err) {
        // Fallback to true if permission or firebase issue occurs
        setIsAvailable(true);
      } finally {
        setIsChecking(false);
      }
    }, 450);

    return () => clearTimeout(delayDebounce);
  }, [username]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalVal = username.trim();
    if (!finalVal || finalVal === "@") {
      setErrorError("Please enter a username.");
      return;
    }
    if (isAvailable === false) {
      setErrorError("This username is already taken.");
      return;
    }
    const cleanUsername = finalVal.startsWith("@") ? finalVal : `@${finalVal}`;
    setErrorError("");
    onSuccess(cleanUsername);
  };

  return (
    <div 
      id="create-username-container" 
      className={`min-h-screen w-full flex items-start justify-center p-6 pt-16 sm:pt-24 antialiased font-sans relative transition-colors duration-300 ${
        isSystemDark ? "bg-[#000000] text-white" : "bg-white text-zinc-950"
      }`}
    >
      {/* Top Left Back Button */}
      <button
        type="button"
        id="btn-back-to-name"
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
              What's your username?
            </h2>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4 text-left">
            <div className="space-y-1.5 relative">
              <input
                type="text"
                placeholder="Enter username"
                value={username}
                onChange={(e) => {
                  let val = e.target.value.trim().toLowerCase().replace(/\s+/g, "_");
                  if (val && !val.startsWith("@")) {
                    val = `@${val}`;
                  }
                  setUsername(val);
                }}
                id="create-username-input"
                className={`w-full px-4 py-3 bg-transparent border border-transparent rounded-xl text-sm font-sans placeholder-zinc-500 transition-all duration-200 outline-none ring-0 ${
                  isSystemDark 
                    ? "bg-zinc-950 text-white focus:border-white" 
                    : "bg-zinc-50 text-black focus:border-black"
                }`}
              />
              
              {/* Checking Status Indicator */}
              <div className="absolute right-3.5 top-3 flex items-center">
                {isChecking && (
                  <Icons.Loader2 className="w-4 h-4 animate-spin text-zinc-400" />
                )}
                {!isChecking && isAvailable === true && username.length > 1 && (
                  <span className="text-emerald-500 text-xs font-semibold flex items-center gap-1 font-sans">
                    <Icons.Check className="w-3.5 h-3.5" /> Available
                  </span>
                )}
                {!isChecking && isAvailable === false && username.length > 1 && (
                  <span className="text-red-500 text-xs font-semibold flex items-center gap-1 font-sans">
                    <Icons.X className="w-3.5 h-3.5" /> Taken
                  </span>
                )}
              </div>

              {errorError && (
                <p className="text-red-500 text-[11px] font-medium font-sans px-1 animate-pulse">
                  {errorError}
                </p>
              )}
            </div>

            {/* Suggestions list of 10 items */}
            <div className="space-y-1.5 pt-1">
              <p className={`text-[11px] font-medium font-sans px-1 transition-colors duration-300 ${
                isSystemDark ? "text-zinc-500" : "text-zinc-400"
              }`}>
                Suggested Usernames:
              </p>
              <div className="grid grid-cols-2 gap-1.5 max-h-40 overflow-y-auto p-1 border border-zinc-100 dark:border-zinc-900 rounded-xl">
                {suggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => setUsername(suggestion)}
                    className={`text-[10px] sm:text-xs py-1.5 px-2.5 rounded-lg font-mono text-left truncate transition-all cursor-pointer ${
                      username === suggestion
                        ? isSystemDark 
                          ? "bg-white text-black font-semibold" 
                          : "bg-black text-white font-semibold"
                        : isSystemDark
                          ? "bg-zinc-950 text-zinc-300 hover:bg-zinc-900"
                          : "bg-zinc-50 text-zinc-700 hover:bg-zinc-100"
                    }`}
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>

            {/* Continue Button */}
            <button
              type="submit"
              disabled={isChecking || isAvailable === false}
              id="create-username-submit-btn"
              className={`w-full h-10 font-bold font-sans rounded-full text-xs sm:text-xs flex items-center justify-center transition-all cursor-pointer shadow-md active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none ${
                isSystemDark 
                  ? "bg-white text-black hover:bg-zinc-100" 
                  : "bg-black text-white hover:bg-zinc-900"
              }`}
            >
              <span>Continue</span>
            </button>
          </form>
        </div>

      </div>
    </div>
  );
}
