// src/components/NeonIcon.tsx
// Line drawings in the manner of the neon loop on the salon's ceiling lamp.

const DRAWINGS: Record<string, string[]> = {
  lashes: [
    "M14 30C34 62 86 62 106 30",
    "M22 40C17 46 12 49 5 50",
    "M35 50C31 58 26 63 19 67",
    "M51 55C49 64 46 70 41 76",
    "M69 55C71 64 74 70 79 76",
    "M85 50C89 58 94 63 101 67",
    "M98 40C103 46 108 49 115 50"
  ],
  nails: [
    "M30 40L32 12C32 9 34 7 37 7H43C46 7 48 9 48 12L50 40Z",
    "M21 55C21 48 26 45 31 45H49C54 45 59 48 59 55V75C59 81 55 85 49 85H31C25 85 21 81 21 75Z",
    "M21 62C30 56 46 69 59 60",
    "M78 56C77 36 81 22 87 18C93 22 97 36 96 56C95 63 79 63 78 56Z",
    "M72 86V62C72 57 75 54 78 53",
    "M102 86V62C102 57 99 54 96 53"
  ],
  brows: [
    "M12 46C30 20 66 12 108 34C74 26 42 32 12 46Z",
    "M22 72C44 54 80 54 102 72C80 88 44 88 22 72Z",
    "M53 71A9 9 0 1 0 71 71A9 9 0 1 0 53 71Z"
  ],
  hair: [
    "M60 8C38 8 26 24 26 44C26 58 34 62 28 84",
    "M60 8C44 14 38 28 38 44C38 60 48 66 42 86",
    "M60 8C82 8 94 24 94 44C94 58 86 62 92 84",
    "M60 8C76 14 82 28 82 44C82 60 72 66 78 86"
  ],
  permanent: [
    "M10 42C28 28 42 18 52 24C57 27 63 27 68 24C78 18 92 28 110 42",
    "M10 42C30 78 90 78 110 42",
    "M10 42C34 40 46 48 60 45C74 48 86 40 110 42"
  ],
  removal: [
    "M12 56C24 36 42 26 62 26",
    "M12 56C28 44 44 38 60 37",
    "M74 28L74.100 28",
    "M86 31L86.100 31",
    "M72 38L72.100 38",
    "M97 37L97.100 37",
    "M84 42L84.100 42",
    "M107 46L107.100 46",
    "M96 50L96.100 50"
  ]
}

interface NeonIconProps {
  name: string
  className?: string
}

const NeonIcon = ({ name, className = "" }: NeonIconProps) => {
  const paths = DRAWINGS[name]
  if (!paths) return null
  return (
    <svg
      viewBox="0 0 120 92"
      strokeWidth={4}
      className={`neon ${className}`}
      aria-hidden="true"
    >
      {paths.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  )
}

export default NeonIcon
