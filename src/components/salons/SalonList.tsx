// src/components/salons/SalonList.tsx
import SalonCard from "@/components/salons/SalonCard"
import { useBranches } from "@/hooks/useBranches"

const SalonList = () => {
  const { places } = useBranches()
  return (
    <ul className="grid gap-4 md:grid-cols-2 md:gap-6">
      {places.map((place) => (
        <li key={place.key} className="card-slot">
          <SalonCard place={place} />
        </li>
      ))}
    </ul>
  )
}

export default SalonList
