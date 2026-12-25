/**
 * The four Vietnamese travel regions the agency operates in.
 *
 * Order is fixed north to south and is the order the region strip renders in.
 * Do not sort this array at the call site: geography is the ordering, not
 * alphabet or package count.
 */

import { mediaUrl } from "@/data/siteMedia"
import { translate } from "@/i18n"
import type { MessageKey } from "@/i18n"

export type RegionSlug = "tay-nguyen" | "mien-bac" | "mien-trung" | "mien-nam"

export type Region = {
  slug: RegionSlug
  /** Display name in the active language, used in pills, chips, and cards. */
  readonly name: string
  /** One line characterising the region, shown as supporting text. */
  readonly characterisation: string
  /** Representative image for the region. */
  image: string | null
}

function region(slug: RegionSlug, nameKey: MessageKey, characterisationKey: MessageKey): Region {
  const image = mediaUrl(`regions/${slug}.webp`)
  return {
    slug,
    get name() { return translate(nameKey) },
    get characterisation() { return translate(characterisationKey) },
    image,
  }
}

export const regions: Region[] = [
  region("tay-nguyen", "home.region.tayNguyen", "home.regions.tayNguyenDescription"),
  region("mien-bac", "home.region.north", "region.northCharacterisation"),
  region("mien-trung", "home.region.central", "home.regions.centralDescription"),
  region("mien-nam", "home.region.south", "home.regions.southDescription"),
]

const regionBySlug = new Map<string, Region>(
  regions.map((region) => [region.slug, region]),
)

/** Look up a region by slug. Returns undefined for unknown slugs from the URL. */
export function findRegion(slug: string): Region | undefined {
  return regionBySlug.get(slug)
}

/** Display name for a slug, falling back to the slug itself when unknown. */
export function regionName(slug: string): string {
  return regionBySlug.get(slug)?.name ?? slug
}
