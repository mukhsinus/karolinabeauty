// src/components/layout/Logo.tsx
import { Link } from "react-router-dom"

/** The salon's round logo as a lock-up: name in capitals, caption spread under it. */
const Logo = () => (
  <Link to="/" className="inline-flex flex-col py-1 uppercase leading-none">
    <span className="text-[1.3125rem] font-semibold tracking-[0.01em]">Karolina</span>{" "}
    <span className="mt-1 text-[0.625rem] font-medium tracking-[0.205em]">
      Beauty Room
    </span>
  </Link>
)

export default Logo
