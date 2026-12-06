"use client";

import { Sparkles } from "lucide-react";

type Props = {
  receiver: string;
  onCelebrate?: () => void;
};

export default function MilkMochaCelebration({ receiver, onCelebrate }: Props) {
  return (
    <div className="milk-mocha-stage" aria-label={`Milk and Mocha bears dancing and wishing ${receiver} happy birthday`}>
      <div className="mm-floating-fx" aria-hidden="true">
        <span className="mm-float mm-f1">♡</span>
        <span className="mm-float mm-f2">✦</span>
        <span className="mm-float mm-f3">🎉</span>
        <span className="mm-float mm-f4">💖</span>
        <span className="mm-float mm-f5">✨</span>
        <span className="mm-float mm-f6">♡</span>
      </div>

      <div className="mm-wish-ribbon">
        <Sparkles size={13} />
        <span>Happy Birthday, {receiver}!</span>
        <Sparkles size={13} />
      </div>

      <div className="mm-bears-pair">
        {/* Milk Bear holding a glowing heart */}
        <div className="mm-bear mm-milk" aria-hidden="true">
          <svg viewBox="0 0 180 190" className="mm-svg">
            {/* Soft shadow */}
            <ellipse cx="90" cy="176" rx="46" ry="8" fill="rgba(0,0,0,0.28)" className="mm-shadow" />

            <g className="mm-body-bounce mm-milk-dance">
              {/* Left & Right Ears */}
              <g className="mm-ears">
                <circle cx="48" cy="48" r="18" fill="#fffaf7" stroke="#4d3b38" strokeWidth="3.5" />
                <circle cx="48" cy="49" r="9" fill="#f7b7c8" />
                <circle cx="132" cy="48" r="18" fill="#fffaf7" stroke="#4d3b38" strokeWidth="3.5" />
                <circle cx="132" cy="49" r="9" fill="#f7b7c8" />
              </g>

              {/* Cute little feet */}
              <ellipse cx="67" cy="164" rx="15" ry="10" fill="#fffaf7" stroke="#4d3b38" strokeWidth="3.5" className="mm-foot-left" />
              <ellipse cx="113" cy="164" rx="15" ry="10" fill="#fffaf7" stroke="#4d3b38" strokeWidth="3.5" className="mm-foot-right" />

              {/* Chubby body */}
              <ellipse cx="90" cy="130" rx="43" ry="38" fill="#fffaf7" stroke="#4d3b38" strokeWidth="3.5" />

              {/* Head */}
              <ellipse cx="90" cy="78" rx="49" ry="42" fill="#fffaf7" stroke="#4d3b38" strokeWidth="3.5" />

              {/* Rosy cheeks */}
              <ellipse cx="56" cy="86" rx="9" ry="5.5" fill="#ff9eb8" opacity="0.72" />
              <ellipse cx="124" cy="86" rx="9" ry="5.5" fill="#ff9eb8" opacity="0.72" />

              {/* Happy curved eyes */}
              <path d="M 65 73 Q 71 66 77 73" fill="none" stroke="#3c2a27" strokeWidth="3.5" strokeLinecap="round" />
              <path d="M 103 73 Q 109 66 115 73" fill="none" stroke="#3c2a27" strokeWidth="3.5" strokeLinecap="round" />

              {/* Muzzle & sweet smile */}
              <ellipse cx="90" cy="84" rx="14" ry="10.5" fill="#fff1eb" />
              <ellipse cx="90" cy="80" rx="5" ry="3.5" fill="#3c2a27" />
              <path d="M 83 87 Q 90 93 97 87" fill="none" stroke="#3c2a27" strokeWidth="2.8" strokeLinecap="round" />

              {/* Paws holding a pulsing heart */}
              <g className="mm-heart-hands">
                <ellipse cx="63" cy="126" rx="13" ry="10" transform="rotate(-18 63 126)" fill="#fffaf7" stroke="#4d3b38" strokeWidth="3.5" />
                <ellipse cx="117" cy="126" rx="13" ry="10" transform="rotate(18 117 126)" fill="#fffaf7" stroke="#4d3b38" strokeWidth="3.5" />
                <path
                  d="M 90 144 C 90 144 64 128 64 111 C 64 101 72 96 80 99 C 85 101 88 105 90 108 C 92 105 95 101 100 99 C 108 96 116 101 116 111 C 116 128 90 144 90 144 Z"
                  fill="#ff5c8d"
                  stroke="#b82d5b"
                  strokeWidth="2.5"
                />
                <ellipse cx="77" cy="109" rx="4.5" ry="2.5" transform="rotate(-25 77 109)" fill="rgba(255,255,255,0.65)" />
              </g>
            </g>
          </svg>
          <span className="mm-name-tag">Milk ♡</span>
        </div>

        {/* Mocha Bear with party hat and continuously popping party popper */}
        <div className="mm-bear mm-mocha" aria-hidden="true">
          <svg viewBox="0 0 190 190" className="mm-svg">
            {/* Soft shadow */}
            <ellipse cx="90" cy="176" rx="46" ry="8" fill="rgba(0,0,0,0.28)" className="mm-shadow" />

            <g className="mm-body-bounce mm-mocha-dance">
              {/* Left & Right Ears */}
              <g className="mm-ears">
                <circle cx="48" cy="48" r="18" fill="#8f634c" stroke="#412a21" strokeWidth="3.5" />
                <circle cx="48" cy="49" r="9" fill="#d8a88d" />
                <circle cx="132" cy="48" r="18" fill="#8f634c" stroke="#412a21" strokeWidth="3.5" />
                <circle cx="132" cy="49" r="9" fill="#d8a88d" />
              </g>

              {/* Cute party hat */}
              <g transform="translate(90, 26) rotate(-8)">
                <polygon points="0,-24 -17,12 17,12" fill="#f58eb2" stroke="#412a21" strokeWidth="3" strokeLinejoin="round" />
                <line x1="-8" y1="-4" x2="10" y2="3" stroke="#ffe099" strokeWidth="3.5" strokeLinecap="round" />
                <line x1="-13" y1="6" x2="14" y2="11" stroke="#9fe6dc" strokeWidth="3" strokeLinecap="round" />
                <circle cx="0" cy="-26" r="6" fill="#ffd97d" stroke="#412a21" strokeWidth="2.5" />
              </g>

              {/* Cute little feet */}
              <ellipse cx="67" cy="164" rx="15" ry="10" fill="#8f634c" stroke="#412a21" strokeWidth="3.5" className="mm-foot-left" />
              <ellipse cx="113" cy="164" rx="15" ry="10" fill="#8f634c" stroke="#412a21" strokeWidth="3.5" className="mm-foot-right" />

              {/* Chubby body */}
              <ellipse cx="90" cy="130" rx="43" ry="38" fill="#8f634c" stroke="#412a21" strokeWidth="3.5" />
              <ellipse cx="90" cy="133" rx="26" ry="23" fill="#c7977b" opacity="0.55" />

              {/* Head */}
              <ellipse cx="90" cy="78" rx="49" ry="42" fill="#8f634c" stroke="#412a21" strokeWidth="3.5" />

              {/* Rosy cheeks */}
              <ellipse cx="56" cy="86" rx="9" ry="5.5" fill="#ff8ea8" opacity="0.65" />
              <ellipse cx="124" cy="86" rx="9" ry="5.5" fill="#ff8ea8" opacity="0.65" />

              {/* Joyful eyes */}
              <circle cx="71" cy="72" r="4.5" fill="#2c1b15" />
              <circle cx="72.5" cy="70.5" r="1.5" fill="#fff" />
              <circle cx="109" cy="72" r="4.5" fill="#2c1b15" />
              <circle cx="110.5" cy="70.5" r="1.5" fill="#fff" />

              {/* Cream muzzle & cheerful smile */}
              <ellipse cx="90" cy="85" rx="15" ry="11" fill="#f6dfcf" />
              <ellipse cx="90" cy="80" rx="5" ry="3.5" fill="#2c1b15" />
              <path d="M 83 87 Q 90 95 97 87" fill="none" stroke="#2c1b15" strokeWidth="2.8" strokeLinecap="round" />

              {/* Left waving paw */}
              <ellipse cx="50" cy="120" rx="13" ry="10" transform="rotate(-32 50 120)" fill="#8f634c" stroke="#412a21" strokeWidth="3.5" />

              {/* Right paw holding Party Popper + continuous looping burst */}
              <g className="mm-popper-arm">
                <ellipse cx="124" cy="122" rx="13" ry="10" transform="rotate(24 124 122)" fill="#8f634c" stroke="#412a21" strokeWidth="3.5" />
                {/* Party popper cone */}
                <g transform="translate(136, 108) rotate(-32)">
                  <polygon points="-8,18 10,18 4,-12 -4,-12" fill="#ffd166" stroke="#412a21" strokeWidth="2.6" strokeLinejoin="round" />
                  <line x1="-5" y1="6" x2="7" y2="6" stroke="#ff5c8d" strokeWidth="3" />
                  <line x1="-3" y1="-2" x2="5" y2="-2" stroke="#68d3cd" strokeWidth="2.6" />
                </g>
                {/* Continuous looping confetti & stars spraying out of popper */}
                <g className="mm-popper-spray" transform="translate(148, 90)">
                  <circle cx="8" cy="-14" r="4" fill="#ff5c8d" className="mm-sp mm-sp1" />
                  <rect x="16" y="-22" width="7" height="4" rx="1.5" fill="#ffd166" className="mm-sp mm-sp2" />
                  <circle cx="22" cy="-6" r="3.5" fill="#68d3cd" className="mm-sp mm-sp3" />
                  <polygon points="10,-28 12,-22 18,-22 13,-18 15,-12 10,-16 5,-12 7,-18 2,-22 8,-22" fill="#ffe680" className="mm-sp mm-sp4" />
                  <rect x="4" y="-8" width="6" height="3.5" rx="1.5" fill="#c77dff" className="mm-sp mm-sp5" />
                  <path d="M 24 -16 Q 30 -24 26 -32" fill="none" stroke="#ff8fb3" strokeWidth="2.4" strokeLinecap="round" className="mm-sp mm-sp6" />
                </g>
              </g>
            </g>
          </svg>
          <span className="mm-name-tag">Mocha 🎉</span>
        </div>
      </div>

      {onCelebrate && (
        <button type="button" className="quiet-button !min-h-9 !px-4 !text-xs mt-3" onClick={onCelebrate}>
          Pop more birthday confetti 🎉
        </button>
      )}
    </div>
  );
}
