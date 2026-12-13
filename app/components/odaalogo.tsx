import React from "react";

export default function OdaaLogo({ className = "w-10 h-10" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      fill="none"
      xmlns="http://w3.org"
    >
      {/* Geengoo Duubaa (Adii fi Daangaa Diimaa) */}
      <circle cx="50" cy="50" r="46" fill="#FFFFFF" stroke="#DC2626" strokeWidth="4" />

      {/* Baala Odaa (Magariisa) */}
      <path
        d="M22 46C22 30 35 20 50 20C65 20 78 30 78 46C83 49 85 56 80 61C75 65 67 63 63 59C58 63 42 63 37 59C33 63 25 65 20 61C15 56 17 49 22 46Z"
        fill="#15803D"
      />

      {/* Dameewwan Odaa */}
      <path
        d="M50 54L36 42M50 54L64 42M50 48V34"
        stroke="#DCFCE7"
        strokeWidth="3"
        strokeLinecap="round"
      />

      {/* Jirma fi Hundee Odaa */}
      <path
        d="M46 56H54L57 78H43L46 56Z"
        fill="#78350F"
      />

      {/* Sarara Miidhaginaa (Magariisa - Diimaa - Adii) */}
      <rect x="28" y="78" width="44" height="3.5" rx="1.5" fill="#15803D" />
      <rect x="33" y="83" width="34" height="3.5" rx="1.5" fill="#DC2626" />
    </svg>
  );
}
