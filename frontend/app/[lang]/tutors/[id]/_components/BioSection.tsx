"use client";

import { useState } from "react";

interface BioSectionProps {
  bio: string;
  readMoreLabel: string;
}

export default function BioSection({ bio, readMoreLabel }: BioSectionProps) {
  const [expanded, setExpanded] = useState(false);
  const isLong = bio.length > 500;

  const displayText = isLong && !expanded ? bio.slice(0, 500) + "..." : bio;

  return (
    <div>
      <p className="text-base leading-relaxed text-gray-700">{displayText}</p>
      {isLong && !expanded && (
        <button
          onClick={() => setExpanded(true)}
          className="mt-2 text-sm font-medium text-indigo-600 hover:text-indigo-700 transition-colors"
        >
          {readMoreLabel}
        </button>
      )}
    </div>
  );
}
