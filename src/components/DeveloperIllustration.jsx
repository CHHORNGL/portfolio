import React from 'react';

export default function DeveloperIllustration() {
  return (
    <svg viewBox="0 0 360 250" role="img" aria-labelledby="developer-title" className="h-full w-full">
      <title id="developer-title">Illustration of a developer working at a laptop</title>
      <defs>
        <linearGradient id="desk" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#17243A" />
          <stop offset="1" stopColor="#10151F" />
        </linearGradient>
      </defs>
      <circle className="illustration-orbit" cx="270" cy="53" r="36" fill="#60A5FA" opacity=".12" />
      <circle className="illustration-spark" cx="72" cy="90" r="3" fill="#A5F3FC" />
      <circle className="illustration-spark illustration-spark-late" cx="293" cy="116" r="2" fill="#C4B5FD" />
      <path d="M28 210h304" stroke="#94A3B8" strokeOpacity=".2" />
      <rect x="39" y="41" width="57" height="118" rx="10" fill="#17212F" stroke="#334155" />
      <path d="M50 58h34M50 70h22M50 82h28" stroke="#64748B" strokeWidth="3" strokeLinecap="round" />
      <rect x="54" y="103" width="27" height="38" rx="5" fill="#1E293B" />
      <path d="M62 103v-8a6 6 0 0 1 12 0v8" fill="none" stroke="#38BDF8" strokeWidth="3" />
      <ellipse cx="191" cy="207" rx="91" ry="12" fill="#05070B" opacity=".7" />
      <path d="M148 166h80l17 34h-112z" fill="#263244" />
      <path d="M164 155c-13-9-18-28-15-46 3-18 17-31 37-31 22 0 36 15 36 37 0 19-7 34-20 42l-4 17h-30z" fill="#E5A47D" />
      <path d="M148 119c-4-31 13-51 39-51 25 0 41 17 37 46-8-6-14-17-17-26-12 13-30 20-59 19z" fill="#26364A" />
      <path d="M168 119h3M198 119h3" stroke="#17212F" strokeWidth="3" strokeLinecap="round" />
      <path d="M178 135c5 4 11 4 16 0" fill="none" stroke="#A95F54" strokeWidth="2" strokeLinecap="round" />
      <path className="illustration-breath" d="M142 177c-20 6-31 18-37 29h138c-8-18-24-29-54-32l-13 14z" fill="#4F80B8" />
      <path d="M156 164l20 23-11 13-22-22zM209 165l-22 22 11 13 22-21z" fill="#E5A47D" />
      <path className="illustration-arm" d="M130 181l-12 20M214 183l17 17" stroke="#E5A47D" strokeWidth="8" strokeLinecap="round" />
      <rect x="125" y="155" width="131" height="51" rx="5" fill="url(#desk)" stroke="#64748B" strokeOpacity=".55" />
      <rect x="134" y="163" width="113" height="35" rx="2" fill="#0B1220" />
      <path className="illustration-code" d="M144 175h28m-28 8h42m-42 8h21" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" opacity=".8" />
      <path className="illustration-code illustration-code-late" d="M177 175h22m-11 8h27" stroke="#A78BFA" strokeWidth="2" strokeLinecap="round" opacity=".8" />
      <path d="M113 206h155l-11 9H124z" fill="#94A3B8" />
    </svg>
  );
}
