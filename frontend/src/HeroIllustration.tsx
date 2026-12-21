import { Component } from "react";
import { HeroIllustrationCopy } from "./constants";

/** Storybook drawing of a route monitor holding a child's hand at a bus stop while the school bus arrives. */
export default class HeroIllustration extends Component {
  /** Render the illustration as an accessible image. */
  render() {
    return (
      <svg
        viewBox="0 0 1120 420"
        role="img"
        aria-label={HeroIllustrationCopy.ACCESSIBLE_NAME}
        className="block h-auto w-full"
      >
        <circle cx="980" cy="80" r="40" fill="#FCD34D" />
        <ellipse cx="220" cy="80" rx="60" ry="18" fill="#FFFFFF" />
        <ellipse cx="640" cy="60" rx="46" ry="14" fill="#FFFFFF" />
        <path d="M0 220 Q300 120 600 200 T1120 160 V345 H0Z" fill="#BBE3B5" />
        <path d="M0 260 Q200 180 420 240 T820 220 T1120 210 V345 H0Z" fill="#86C98C" />
        <rect x="517" y="250" width="10" height="40" rx="5" fill="#8A5A2B" />
        <circle cx="522" cy="236" r="28" fill="#3F9A4E" />
        <rect x="597" y="258" width="10" height="34" rx="5" fill="#8A5A2B" />
        <circle cx="602" cy="246" r="22" fill="#4CAF5E" />
        <rect x="685" y="246" width="10" height="44" rx="5" fill="#8A5A2B" />
        <circle cx="690" cy="230" r="32" fill="#3F9A4E" />
        <rect x="0" y="330" width="1120" height="15" fill="#E2E8F0" />
        <rect x="0" y="345" width="1120" height="50" fill="#64748B" />
        <path d="M0 370 H1120" stroke="#F8FAFC" strokeWidth="3" strokeDasharray="18 14" />
        <rect x="0" y="395" width="1120" height="25" fill="#86C98C" />
        <rect x="397" y="246" width="7" height="92" rx="3.5" fill="#475569" />
        <circle cx="400" cy="240" r="24" fill="#3C3AF1" />
        <rect x="389" y="229" width="22" height="17" rx="5" fill="none" stroke="#FFFFFF" strokeWidth="2.5" />
        <path d="M389 238 H411 M394 246 V251 M406 246 V251" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
        <g transform="translate(1150 -8) scale(-1 1)">
          <ellipse cx="190" cy="378" rx="160" ry="8" fill="#0F172A" opacity="0.15" />
          <rect x="40" y="196" width="300" height="152" rx="40" fill="#F5B700" />
          <rect x="62" y="216" width="54" height="52" rx="16" fill="#EDF2FF" />
          <rect x="124" y="216" width="54" height="52" rx="16" fill="#EDF2FF" />
          <rect x="186" y="216" width="54" height="52" rx="16" fill="#EDF2FF" />
          <path d="M72 228 Q82 222 92 228 M134 228 Q144 222 154 228 M196 228 Q206 222 216 228" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" fill="none" />
          <rect x="250" y="212" width="42" height="120" rx="14" fill="#EDF2FF" />
          <path d="M271 218 V326" stroke="#C3D2FF" strokeWidth="3" />
          <rect x="298" y="212" width="34" height="64" rx="16" fill="#EDF2FF" />
          <rect x="40" y="286" width="210" height="10" rx="5" fill="#18174F" />
          <circle cx="326" cy="314" r="9" fill="#FFF7D6" />
          <rect x="30" y="336" width="320" height="16" rx="8" fill="#334155" />
          <circle cx="100" cy="352" r="27" fill="#1E293B" />
          <circle cx="100" cy="352" r="11" fill="#CBD5E1" />
          <circle cx="284" cy="352" r="27" fill="#1E293B" />
          <circle cx="284" cy="352" r="11" fill="#CBD5E1" />
        </g>
        <text x="1005" y="314" textAnchor="middle" fontFamily="Lexend, sans-serif" fontWeight="700" fontSize="20" fill="#18174F">{HeroIllustrationCopy.BUS_SIGN}</text>
        <g>
          <ellipse cx="196" cy="341.5" rx="27.5" ry="6" fill="#0F172A" opacity="0.12" />
          <rect x="181" y="311.5" width="12.5" height="27.5" rx="6.2" fill="#1E3A8A" />
          <rect x="198.5" y="311.5" width="12.5" height="27.5" rx="6.2" fill="#1E3A8A" />
          <rect x="161" y="271.5" width="20" height="37.5" rx="8.8" fill="#3C3AF1" />
          <path d="M211 279 L226 270" stroke="#F5B700" strokeWidth="11.2" strokeLinecap="round" />
          <circle cx="226" cy="270" r="6.5" fill="#F1C27D" />
          <rect x="173.5" y="266.5" width="45" height="50" rx="20" fill="#F5B700" />
          <circle cx="196" cy="246.5" r="23.8" fill="#F1C27D" />
          <path d="M172.2 245.2 A23.8 23.8 0 0 1 219.8 245.2 Q206.7 233.4 196 235.8 Q185.3 233.4 172.2 245.2Z" fill="#111827" />
          <circle cx="188.6" cy="250.2" r="3.1" fill="#1E293B" />
          <circle cx="203.4" cy="250.2" r="3.1" fill="#1E293B" />
          <circle cx="183.3" cy="257.8" r="4.3" fill="#F9A8A8" />
          <circle cx="208.7" cy="257.8" r="4.3" fill="#F9A8A8" />
          <path d="M190.3 258 Q196 264.1 201.7 258" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        </g>
        <g>
          <ellipse cx="272" cy="341.5" rx="37.5" ry="7.5" fill="#0F172A" opacity="0.12" />
          <rect x="252" y="289" width="15" height="50" rx="7.5" fill="#18174F" />
          <rect x="277" y="289" width="15" height="50" rx="7.5" fill="#18174F" />
          <path d="M249.5 234 L226 270" stroke="#7C3AED" strokeWidth="15" strokeLinecap="round" />
          <circle cx="226" cy="270" r="8" fill="#E0AC69" />
          <path d="M294.5 234 L330 168" stroke="#7C3AED" strokeWidth="15" strokeLinecap="round" />
          <circle cx="330" cy="168" r="8" fill="#E0AC69" />
          <rect x="242" y="219" width="60" height="85" rx="27.5" fill="#7C3AED" />
          <rect x="249.5" y="226.5" width="45" height="70" rx="20" fill="#FB923C" />
          <rect x="249.5" y="256.5" width="45" height="7.5" fill="#FEF3C7" />
          <circle cx="272" cy="189" r="30" fill="#E0AC69" />
          <path d="M242 187.8 A30 30 0 0 1 302 187.8 Q285.5 172.5 272 175.5 Q258.5 172.5 242 187.8Z" fill="#5B3A1A" />
          <circle cx="294.5" cy="162" r="12.6" fill="#5B3A1A" />
          <circle cx="261.5" cy="193.5" r="3.8" fill="#1E293B" />
          <circle cx="282.5" cy="193.5" r="3.8" fill="#1E293B" />
          <circle cx="254" cy="202.8" r="5.8" fill="#F9A8A8" />
          <circle cx="290" cy="202.8" r="5.8" fill="#F9A8A8" />
          <path d="M265 203 Q272 210.5 279 203" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" fill="none" />
        </g>
      </svg>
    );
  }
}
