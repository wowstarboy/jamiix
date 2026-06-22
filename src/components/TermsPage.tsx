import React from "react";
import * as Icons from "lucide-react";

interface TermsPageProps {
  isSystemDark: boolean;
  onBack: () => void;
}

export default function TermsPage({ isSystemDark, onBack }: TermsPageProps) {
  return (
    <div 
      id="terms-page-container" 
      className={`min-h-screen w-full flex flex-col items-center p-6 pt-12 sm:pt-16 antialiased font-sans transition-colors duration-300 ${
        isSystemDark ? "bg-[#000000] text-zinc-300" : "bg-white text-zinc-700"
      }`}
    >
      {/* Back Button */}
      <div className="w-full max-w-2xl flex justify-start mb-6">
        <button
          type="button"
          id="btn-terms-back"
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
            Terms of Service
          </h1>
          <p className="text-xs text-zinc-500 mt-1 font-mono">Last updated: June 22, 2026</p>
        </div>

        <div className="space-y-6 text-sm leading-relaxed">
          <section className="space-y-2">
            <h2 className={`text-lg font-bold transition-colors duration-300 ${
              isSystemDark ? "text-white" : "text-black"
            }`}>
              1. Acceptance of Terms
            </h2>
            <p>
              By accessing, browsing, registering for, or using the JamiiClub mobile applet or dynamic server application, you acknowledge that you have read, understood, and agreed to be bound by these Terms of Service. If you do not agree, please do not access or use our services.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className={`text-lg font-bold transition-colors duration-300 ${
              isSystemDark ? "text-white" : "text-black"
            }`}>
              2. Eligibility & Account Security
            </h2>
            <p>
              You represent and warrant that you are at least 13 years of age. You agree to register a single, verified account, verify your email address to validate ownership, and choose a unique username.
            </p>
            <p>
              You are entirely responsible for maintaining the confidentiality of your credentials and password. Any actions performed using your JamiiClub profile or unique username will be deemed authorized by you.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className={`text-lg font-bold transition-colors duration-300 ${
              isSystemDark ? "text-white" : "text-black"
            }`}>
              3. Username Reservation & Real-Time Directory
            </h2>
            <p>
              Usernames are reserved in the JamiiClub Firestore database on a first-come, first-served basis. We perform real-time checks to protect users against duplicate identifiers. 
            </p>
            <p>
              We reserve the absolute right to reclaim, remove, or modify any username registered under your account if we discover trademark violations, impersonations, or inappropriate linguistic identifiers.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className={`text-lg font-bold transition-colors duration-300 ${
              isSystemDark ? "text-white" : "text-black"
            }`}>
              4. Code of Conduct & Submissions
            </h2>
            <p>
              As a JamiiClub member, you may submit posts, commentary, and files (such as background styling suggestions or profile entries). You agree NOT to publish content that is:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Illegal, threatening, abusive, or explicitly harmful.</li>
              <li>Infringing on intellectual property or third-party copyrights.</li>
              <li>Designed to disrupt the server, database operations, or index loops.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className={`text-lg font-bold transition-colors duration-300 ${
              isSystemDark ? "text-white" : "text-black"
            }`}>
              5. Disclaimer of Warranties & Limitation of Liability
            </h2>
            <p>
              Our services are provided on an "as-is" and "as-available" basis without any express or implied warranties. JamiiClub will not be held liable for any direct, indirect, incidental, special, or consequential damages resulting from connection drop-offs or account data revisions.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className={`text-lg font-bold transition-colors duration-300 ${
              isSystemDark ? "text-white" : "text-black"
            }`}>
              6. Governing Law & Contact details
            </h2>
            <p>
              These Terms of Service are governed by the applicable internet safety legislation and commercial terms of the service platform.
            </p>
            <p>
              If you wish to dispute these provisions or present legal queries, please contact our administrative desk:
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
