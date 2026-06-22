import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import * as Icons from "lucide-react";
import { signInWithPopup, GoogleAuthProvider } from "firebase/auth";
import { auth } from "../lib/firebase";
import { ClubUser } from "../types";
import CreateAccountPage from "./CreateAccountPage";
import CreateNamePage from "./CreateNamePage";
import CreateUsernamePage from "./CreateUsernamePage";
import CreatePasswordPage from "./CreatePasswordPage";
import VerificationPage from "./VerificationPage";
import SignInPage from "./SignInPage";
import ForgotPasswordPage from "./ForgotPasswordPage";
import ResetPasswordPage from "./ResetPasswordPage";
import PrivacyPage from "./PrivacyPage";
import TermsPage from "./TermsPage";
import { doc, setDoc } from "firebase/firestore";
import { db } from "../lib/firebase";

interface LoginPageProps {
  onLoginSuccess: (user: ClubUser) => void;
  onBypass?: () => void;
}

export default function LoginPage({ onLoginSuccess, onBypass }: LoginPageProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  const [view, setView] = useState<'login' | 'create-email' | 'create-name' | 'create-username' | 'create-password' | 'verification' | 'signin' | 'forgot-password' | 'reset-password' | 'privacy' | 'terms'>('login');
  const [tempEmail, setTempEmail] = useState("");
  const [tempName, setTempName] = useState("");
  const [tempUsername, setTempUsername] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  const handleEmailSuccess = (email: string) => {
    setTempEmail(email);
    setView('create-name');
  };

  const handleNameSuccess = (name: string) => {
    setTempName(name);
    setView('create-username');
  };

  const handleUsernameSuccess = (username: string) => {
    setTempUsername(username);
    setView('create-password');
  };

  const handlePasswordSubmit = async (password: string) => {
    setIsLoading(true);
    setView('verification');
    try {
      const emailUsername = tempUsername.replace("@", "");
      // Reserve/Register the username in real-time in firestore
      await setDoc(doc(db, "usernames", emailUsername), {
        email: tempEmail,
        createdAt: Date.now()
      });
    } catch (error) {
      console.error("Firestore username reservation failed, we will proceed to verification screen:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerificationSuccess = () => {
    const clubUser: ClubUser = {
      username: tempUsername || "@user",
      displayName: tempName || "JamiiClub User",
      avatarColor: "bg-indigo-600 text-white",
      isVerified: true,
      bio: "JamiiClub verified member.",
      views: 1
    };
    onLoginSuccess(clubUser);
  };

  const handleSignInSubmit = (identity: string) => {
    setIsLoading(true);
    setTimeout(() => {
      const usernameClean = identity.startsWith("@") ? identity : `@${identity}`;
      const namePart = identity.replace("@", "").split("@")[0] || "User";
      const displayNameClean = namePart.charAt(0).toUpperCase() + namePart.slice(1);
      
      const clubUser: ClubUser = {
        username: usernameClean,
        displayName: displayNameClean,
        avatarColor: "bg-indigo-600 text-white",
        isVerified: true,
        bio: "JamiiClub member.",
        views: 1
      };
      onLoginSuccess(clubUser);
      setIsLoading(false);
    }, 1200);
  };

  const handleForgotPasswordSubmit = (email: string) => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setView('reset-password');
    }, 1200);
  };

  const handleResetPasswordSuccess = (password: string) => {
    setIsLoading(true);
    setTimeout(() => {
      // Direct login after resetting password successfully
      const emailUsername = tempEmail ? tempEmail.split("@")[0] : "member";
      const clubUser: ClubUser = {
        username: tempUsername ? tempUsername : `@${emailUsername}`,
        displayName: tempName ? tempName : (emailUsername.charAt(0).toUpperCase() + emailUsername.slice(1)),
        avatarColor: "bg-indigo-600 text-white",
        isVerified: true,
        bio: "JamiiClub verified member.",
        views: 1
      };
      onLoginSuccess(clubUser);
      setIsLoading(false);
    }, 1200);
  };

  // Monitor system dark mode preferences
  const [isSystemDark, setIsSystemDark] = useState(() => {
    if (typeof window !== "undefined") {
      return window.matchMedia("(prefers-color-scheme: dark)").matches;
    }
    return true;
  });

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const listener = (e: MediaQueryListEvent) => {
      setIsSystemDark(e.matches);
    };
    media.addEventListener("change", listener);
    return () => media.removeEventListener("change", listener);
  }, []);

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      
      const emailUsername = user.email ? user.email.split("@")[0] : "user";
      const clubUser: ClubUser = {
        username: `@${emailUsername}`,
        displayName: user.displayName || "JamiiSpace User",
        avatarColor: "bg-indigo-600 text-white",
        isVerified: true,
        bio: "JamiiSpace verified member.",
        views: 1
      };
      
      onLoginSuccess(clubUser);
    } catch (error) {
      console.error("Firebase Google Auth Error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // 1. SPLASH PAGE
  if (showSplash) {
    return (
      <div className={`min-h-screen w-full flex items-center justify-center pb-24 transition-colors duration-300 ${
        isSystemDark ? "bg-[#000000]" : "bg-white"
      }`}>
        <motion.div
          animate={{ rotate: [0, 360, 360] }}
          transition={{
            duration: 5,
            ease: "linear",
            times: [0, 0.4, 1],
            repeat: Infinity
          }}
          className={`flex items-center justify-center animate-pulse ${
            isSystemDark ? "text-white" : "text-black"
          }`}
          style={{ animationDuration: '2s' }}
        >
          <svg xmlns="http://www.w3.org/2000/svg" id="Bold" viewBox="0 0 24 24" className="w-[84px] h-[84px] fill-current">
            <path d="M20.463,7.713l-9.1-6.677A5.317,5.317,0,0,0,2.9,5.323V18.677a5.311,5.311,0,0,0,8.46,4.287l9.105-6.677a5.315,5.315,0,0,0,0-8.574Zm-1.774,6.155-9.1,6.677A2.317,2.317,0,0,1,5.9,18.677V5.323a2.276,2.276,0,0,1,1.27-2.066A2.328,2.328,0,0,1,8.223,3a2.3,2.3,0,0,1,1.362.455l9.1,6.677a2.316,2.316,0,0,1,0,3.736Z"/>
          </svg>
        </motion.div>
      </div>
    );
  }

  // 2. SUBPAGES/WIZARDS
  if (view === 'create-email') {
    return (
      <CreateAccountPage
        isSystemDark={isSystemDark}
        onBack={() => setView('login')}
        onSuccess={handleEmailSuccess}
      />
    );
  }

  if (view === 'create-name') {
    return (
      <CreateNamePage
        isSystemDark={isSystemDark}
        onBack={() => setView('create-email')}
        onSuccess={handleNameSuccess}
      />
    );
  }

  if (view === 'create-username') {
    return (
      <CreateUsernamePage
        isSystemDark={isSystemDark}
        displayName={tempName}
        onBack={() => setView('create-name')}
        onSuccess={handleUsernameSuccess}
      />
    );
  }

  if (view === 'create-password') {
    return (
      <CreatePasswordPage
        isSystemDark={isSystemDark}
        onBack={() => setView('create-username')}
        onSubmit={handlePasswordSubmit}
      />
    );
  }

  if (view === 'verification') {
    return (
      <VerificationPage
        isSystemDark={isSystemDark}
        email={tempEmail}
        onSuccess={handleVerificationSuccess}
      />
    );
  }

  if (view === 'signin') {
    return (
      <SignInPage
        isSystemDark={isSystemDark}
        onBack={() => setView('login')}
        onForgotPassword={() => setView('forgot-password')}
        onSubmit={handleSignInSubmit}
      />
    );
  }

  if (view === 'forgot-password') {
    return (
      <ForgotPasswordPage
        isSystemDark={isSystemDark}
        onBack={() => setView('signin')}
        onSubmit={handleForgotPasswordSubmit}
      />
    );
  }

  if (view === 'reset-password') {
    return (
      <ResetPasswordPage
        isSystemDark={isSystemDark}
        onSuccess={handleResetPasswordSuccess}
      />
    );
  }

  return (
    <div id="login-container-page" className={`min-h-screen flex items-center justify-center p-6 antialiased font-sans transition-colors duration-300 ${
      isSystemDark ? "bg-[#000000] text-white" : "bg-white text-zinc-950"
    }`}>
      
      {/* Centered Authentication Form Card */}
      <div className="w-full max-w-sm flex flex-col items-center space-y-6">
        
        {/* Centered App Logo */}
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

        <div className="w-full">
          <AnimatePresence mode="wait">
            {isLoading ? (
              <motion.div 
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center space-y-4 py-12"
              >
                <div className="relative w-10 h-10">
                  <div className={`absolute inset-0 rounded-full border-4 ${
                    isSystemDark ? "border-zinc-850" : "border-zinc-100"
                  }`} />
                  <div className={`absolute inset-0 rounded-full border-4 ${isSystemDark ? "border-white" : "border-black"} border-t-transparent animate-spin`} />
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="options"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-5 text-left"
              >
              
              {/* Login Options Buttons */}
              <div className="space-y-2.5">
                {/* Google Button */}
                <button
                  id="google-signin-btn"
                  onClick={handleGoogleSignIn}
                  className={`w-full h-9 font-semibold font-sans rounded-full text-xs sm:text-xs flex items-center justify-center gap-2.5 transition-all cursor-pointer shadow-sm active:scale-[0.98] ${
                    isSystemDark 
                      ? "bg-white text-black hover:bg-zinc-100" 
                      : "bg-zinc-100 hover:bg-zinc-200/80 text-zinc-900 border border-zinc-200"
                  }`}
                >
                  {/* Google Multicolor Native Logo */}
                  <svg viewBox="0 0 24 24" width="14" height="14" xmlns="http://www.w3.org/2000/svg" className="shrink-0">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                  </svg>
                  <span>Continue with Google</span>
                </button>
 
                {/* Apple Button */}
                <button
                  id="apple-signin-btn"
                  onClick={() => {}}
                  className={`w-full h-9 font-semibold font-sans rounded-full text-xs sm:text-xs flex items-center justify-center gap-2.5 transition-all cursor-pointer shadow-sm active:scale-[0.98] ${
                    isSystemDark 
                      ? "bg-zinc-900 hover:bg-zinc-850/80 text-white border border-zinc-800" 
                      : "bg-white hover:bg-zinc-50 border border-zinc-200 text-zinc-900"
                  }`}
                >
                  <Icons.Apple className={`w-3.5 h-3.5 shrink-0 fill-current ${
                    isSystemDark ? "text-white" : "text-zinc-900"
                  }`} />
                  <span>Continue with Apple</span>
                </button>
 
                {/* Create Account Button */}
                <button
                  id="create-email-btn"
                  onClick={() => setView('create-email')}
                  className={`w-full h-9 font-semibold font-sans rounded-full text-xs sm:text-xs flex items-center justify-center gap-2.5 transition-all cursor-pointer shadow-sm active:scale-[0.98] ${
                    isSystemDark 
                      ? "bg-zinc-900 hover:bg-zinc-850 text-white" 
                      : "bg-zinc-50 hover:bg-zinc-100 text-zinc-900 border border-zinc-200"
                  }`}
                >
                  <Icons.Mail className="w-3.5 h-3.5 text-zinc-500" />
                  <span>Create Account</span>
                </button>
 
                {/* Log In Button */}
                <button
                  id="login-email-btn"
                  onClick={() => setView('signin')}
                  className={`w-full h-9 font-semibold font-sans rounded-full text-xs sm:text-xs flex items-center justify-center gap-2.5 transition-all cursor-pointer shadow-sm active:scale-[0.98] ${
                    isSystemDark 
                      ? "bg-zinc-900 hover:bg-zinc-850 text-white" 
                      : "bg-zinc-50 hover:bg-zinc-100 text-zinc-900 border border-zinc-200"
                  }`}
                >
                  <Icons.Key className="w-3.5 h-3.5 text-zinc-500" />
                  <span>Log In</span>
                </button>
              </div>
 
              {/* Agreement Policy under account options */}
              <div className={`text-[10px] text-center pt-2 transition-colors duration-300 ${
                isSystemDark ? "text-zinc-500" : "text-zinc-450"
              }`}>
                By continuing, you agree to our{" "}
                <button type="button" className={`underline cursor-pointer transition-colors ${
                  isSystemDark ? "hover:text-zinc-300 text-zinc-400" : "hover:text-zinc-900 text-zinc-600"
                }`}>Terms of Service</button>
                {" "}and{" "}
                <button type="button" className={`underline cursor-pointer transition-colors ${
                  isSystemDark ? "hover:text-zinc-300 text-zinc-400" : "hover:text-zinc-900 text-zinc-600"
                }`}>Privacy Policy</button>.
              </div>
 
              {/* Guest / Bypass Link */}
              {onBypass && (
                <div className="pt-2 text-center">
                  <button
                    onClick={onBypass}
                    className="text-[10px] font-mono font-medium text-zinc-500 hover:text-zinc-400 transition-colors uppercase tracking-wider cursor-pointer"
                  >
                    Explore as Guest (Bypass)
                  </button>
                </div>
              )}
 
              {/* Get App Button */}
              <div className="pt-3 text-center flex justify-center">
                <button
                  id="get-app-btn"
                  onClick={() => {}}
                  className={`w-full h-9 font-semibold font-sans rounded-full text-xs sm:text-xs flex items-center justify-center gap-2.5 transition-all cursor-pointer shadow-sm active:scale-[0.98] ${
                    isSystemDark 
                      ? "bg-white text-black hover:bg-zinc-100" 
                      : "bg-black text-white hover:bg-zinc-900"
                  }`}
                >
                  <Icons.Smartphone className="w-3.5 h-3.5" />
                  <span>Get App</span>
                </button>
              </div>
 
              {/* JamiiClub Branding & Copyright */}
              <div className="pt-5 text-center flex flex-col items-center justify-center">
                <span className={`font-lobster text-2xl sm:text-3xl transition-colors duration-300 ${
                  isSystemDark ? "text-white animate-pulse" : "text-black animate-pulse"
                }`} style={{ animationDuration: '3s' }}>
                  JamiiClub
                </span>
                <span className={`text-[10px] sm:text-[10px] mt-1.5 font-sans transition-colors duration-300 ${
                  isSystemDark ? "text-zinc-600" : "text-zinc-400"
                }`}>
                  &copy; {new Date().getFullYear()} JamiiClub. All rights reserved.
                </span>
              </div>
            </motion.div>
          )}
         </AnimatePresence>
        </div>
      </div>
 
    </div>
  );
}
