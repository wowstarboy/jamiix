import React from "react";
import * as Icons from "lucide-react";

interface PrivacyPageProps {
  isSystemDark: boolean;
  onBack: () => void;
}

export default function PrivacyPage({ isSystemDark, onBack }: PrivacyPageProps) {
  return (
    <div 
      id="privacy-page-container" 
      className={`min-h-screen w-full flex flex-col items-center p-6 pt-12 sm:pt-16 antialiased font-sans transition-colors duration-300 ${
        isSystemDark ? "bg-[#000000] text-zinc-300" : "bg-white text-zinc-700"
      }`}
    >
      {/* Back Button */}
      <div className="w-full max-w-2xl flex justify-start mb-6">
        <button
          type="button"
          id="btn-privacy-back"
          onClick={onBack}
          className={`p-2 rounded-full transition-all cursor-pointer hover:scale-105 active:scale-95 flex items-center gap-2 text-xs font-semibold ${
            isSystemDark 
              ? "text-zinc-400 hover:text-white hover:bg-zinc-900" 
              : "text-zinc-600 hover:text-black hover:bg-zinc-100"
          }`}
        >
          <Icons.ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>
      </div>

      {/* Main Content Area */}
      <div className="w-full max-w-2xl space-y-6">
        <div className="border-b border-zinc-105 dark:border-zinc-900 pb-4">
          <h1 className={`text-3xl font-extrabold tracking-tight transition-colors duration-300 ${
            isSystemDark ? "text-white" : "text-black"
          }`}>
            Privacy Policy
          </h1>
          <p className="text-xs text-zinc-500 mt-1 font-mono">Last updated: June 22, 2026</p>
        </div>

        <div className="space-y-6 text-sm leading-relaxed">
          <section className="space-y-2">
            <h2 className={`text-lg font-bold transition-colors duration-300 ${
              isSystemDark ? "text-white" : "text-black"
            }`}>
              1. Introduction
            </h2>
            <p>
              Welcome to JamiiClub. We respect your privacy and are committed to protecting your personal data. This privacy policy will inform you about how we look after your personal data when you visit our website or use our application (regardless of where you visit it from) and tell you about your privacy rights and how the law protects you.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className={`text-lg font-bold transition-colors duration-300 ${
              isSystemDark ? "text-white" : "text-black"
            }`}>
              2. The Data We Collect About You
            </h2>
            <p>
              Personal data, or personal information, means any information about an individual from which that person can be identified. It does not include data where the identity has been removed (anonymous data).
            </p>
            <p>
              We may collect, use, store and transfer different kinds of personal data about you which we have grouped together as follows:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li><strong>Identity Data:</strong> includes your first name, last name, username or similar identifier, and verification status.</li>
              <li><strong>Contact Data:</strong> includes your email address.</li>
              <li><strong>Technical Data:</strong> includes internet protocol (IP) address, your login data, browser type and version, time zone setting and location, browser plug-in types and versions, operating system and platform, and other technology on the devices you use to access this website.</li>
              <li><strong>Profile Data:</strong> includes your username, password, display name, user bio, preferences, feedback, and interactive submissions in JamiiClub.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className={`text-lg font-bold transition-colors duration-300 ${
              isSystemDark ? "text-white" : "text-black"
            }`}>
              3. How We Use Your Personal Data
            </h2>
            <p>
              We will only use your personal data when the law allows us to. Most commonly, we will use your personal data in the following circumstances:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li>To register you as a new member and setup your profile securely.</li>
              <li>To deliver real-time database checks for username availability and prevent duplicates.</li>
              <li>To verify your account email parameters and secure your authentication credentials.</li>
              <li>To optimize community feeds, direct messaging (vibrations & chats), and notifications.</li>
              <li>Where it is necessary for our legitimate interests and your interests and fundamental rights do not override those interests.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className={`text-lg font-bold transition-colors duration-300 ${
              isSystemDark ? "text-white" : "text-black"
            }`}>
              4. Data Security
            </h2>
            <p>
              We have put in place appropriate security measures to prevent your personal data from being accidentally lost, used or accessed in an unauthorized way, altered or disclosed. In addition, we limit access to your personal data to those employees, agents, contractors and other third parties who have a business need to know.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className={`text-lg font-bold transition-colors duration-300 ${
              isSystemDark ? "text-white" : "text-black"
            }`}>
              5. Data Retention
            </h2>
            <p>
              We will only retain your personal data for as long as necessary to fulfill the purposes we collected it for, including for the purposes of satisfying any legal, accounting, or reporting requirements.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className={`text-lg font-bold transition-colors duration-300 ${
              isSystemDark ? "text-white" : "text-black"
            }`}>
              6. Contact Us
            </h2>
            <p>
              If you have any questions about this privacy policy or our privacy practices, please contact us by writing to our official administration:
            </p>
            <p className="font-mono text-xs bg-zinc-100 dark:bg-zinc-950 p-3 rounded-lg border border-zinc-200 dark:border-zinc-900 inline-block">
              Email: contact@jamiiclub.com
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
