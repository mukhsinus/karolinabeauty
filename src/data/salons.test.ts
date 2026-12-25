import { describe, expect, it } from "vitest"
import {
  branchAddress,
  branchParam,
  findBranchByParam,
  salonOfBranch,
  type Branch
} from "./salons"

const chilanzar: Branch = { _id: "a1", name: "Чиланзар", address: "ул. Фурката 15/1" }
const yunusabad: Branch = { _id: "b2", name: "Юнусабад", slug: "yunusabad" }
const third: Branch = { _id: "c3", name: "Сергели", address: "ул. Новая, 5" }
const t = (key: string) => `«${key}»`

describe("salons", () => {
  it("match database branches with or without a slug", () => {
    expect(salonOfBranch(chilanzar)?.slug).toBe("chilanzar")
    expect(salonOfBranch(yunusabad)?.slug).toBe("yunusabad")
    expect(salonOfBranch(third)).toBeUndefined()
  })

  it("are found by a readable link as well as by an id", () => {
    const all = [chilanzar, yunusabad, third]
    for (const branch of all) {
      expect(findBranchByParam(all, branchParam(branch))).toBe(branch)
      expect(findBranchByParam(all, branch._id)).toBe(branch)
    }
    expect(findBranchByParam(all, "unknown")).toBeUndefined()
  })

  it("show the address from the database once an admin has changed it", () => {
    expect(branchAddress(chilanzar, t)).toBe("«branches.friendship.address»")
    expect(branchAddress({ ...chilanzar, address: "ул. Другая, 1" }, t)).toBe(
      "ул. Другая, 1"
    )
    expect(branchAddress(third, t)).toBe("ул. Новая, 5")
  })
})
