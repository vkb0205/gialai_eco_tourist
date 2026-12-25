import type { RegionSlug } from "./regions"
import { translate } from "@/i18n"
import type { MessageKey } from "@/i18n"

/**
 * ============================================================================
 * REPRESENTATIVE SAMPLE DATA - NOT VERIFIED INVENTORY
 * ============================================================================
 *
 * Vehicle records below are illustrative. Models, capacities, and prices are
 * drafted for layout and filtering purposes only.
 *
 * Before this catalogue is presented as bookable inventory:
 *   1. Replace every record with agency-supplied, verified content.
 *   2. Replace the placeholder photography with licensed images.
 *   3. Delete this banner.
 *
 * Prices are starting prices per day in đồng, never booking totals.
 */

/** Vehicle category. Keys are stable and appear in the URL. */
export type VehicleCategory = "sedan" | "suv" | "van" | "minibus" | "bus" | "pickup"

/** Transmission type. */
export type Transmission = "auto" | "manual"

/** Fuel type. */
export type FuelType = "xang" | "dau" | "dien" | "hybrid"

/** Driver option. */
export type DriverOption = "co-tai-xe" | "tu-lai"

export type Vehicle = {
  /** Stable numeric identifier. */
  id: number
  /** URL-safe identifier. */
  slug: string
  /** Display name, e.g. "Toyota Vios". */
  name: string
  /** Manufacturer brand. */
  brand: string
  category: VehicleCategory
  /** Seats including driver. */
  seats: number
  /** Luggage capacity in large bags. */
  luggageCapacity: number
  transmission: Transmission
  fuel: FuelType
  /** Starting price per day in đồng. */
  pricePerDayVnd: number
  /** Whether a driver is included or available. */
  driverOption: DriverOption
  /** Regions this vehicle is available in. */
  regionSlugs: RegionSlug[]
  /** Representative image URL. */
  image: string
  /** Short description. */
  blurb: string
  /** Key features shown as tags. */
  features: string[]
  /** Whether this vehicle is suited for B2B / large-group transit. */
  b2bCapable: boolean
}

const IMG_SEDAN =
  "https://images.unsplash.com/photo-1549317661-bd32c8d0db23?auto=format&fit=crop&w=900&q=80"
const IMG_SUV =
  "https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?auto=format&fit=crop&w=900&q=80"
const IMG_VAN =
  "https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&w=900&q=80"
const IMG_MINIBUS =
  "https://images.unsplash.com/photo-1570125909232-21826df12fdd?auto=format&fit=crop&w=900&q=80"
const IMG_BUS =
  "https://images.unsplash.com/photo-1570125909517-53a21f8eae2e?auto=format&fit=crop&w=900&q=80"
const IMG_PICKUP =
  "https://images.unsplash.com/photo-1559416523-140ddc3d238c?auto=format&fit=crop&w=900&q=80"

const vehicleData: Vehicle[] = [
  // Sedans
  {
    id: 1,
    slug: "toyota-vios",
    name: "Toyota Vios",
    brand: "Toyota",
    category: "sedan",
    seats: 4,
    luggageCapacity: 3,
    transmission: "auto",
    fuel: "xang",
    pricePerDayVnd: 800_000,
    driverOption: "co-tai-xe",
    regionSlugs: ["tay-nguyen", "mien-trung", "mien-nam"],
    image: IMG_SEDAN,
    blurb: "",
    features: [],
    b2bCapable: false,
  },
  {
    id: 2,
    slug: "hyundai-accent",
    name: "Hyundai Accent",
    brand: "Hyundai",
    category: "sedan",
    seats: 4,
    luggageCapacity: 3,
    transmission: "auto",
    fuel: "xang",
    pricePerDayVnd: 750_000,
    driverOption: "co-tai-xe",
    regionSlugs: ["tay-nguyen", "mien-trung"],
    image: IMG_SEDAN,
    blurb: "",
    features: [],
    b2bCapable: false,
  },
  {
    id: 3,
    slug: "mazda-3",
    name: "Mazda 3",
    brand: "Mazda",
    category: "sedan",
    seats: 4,
    luggageCapacity: 3,
    transmission: "auto",
    fuel: "hybrid",
    pricePerDayVnd: 1_100_000,
    driverOption: "co-tai-xe",
    regionSlugs: ["tay-nguyen", "mien-nam"],
    image: IMG_SEDAN,
    blurb: "",
    features: [],
    b2bCapable: false,
  },

  // SUVs
  {
    id: 4,
    slug: "toyota-fortuner",
    name: "Toyota Fortuner",
    brand: "Toyota",
    category: "suv",
    seats: 7,
    luggageCapacity: 5,
    transmission: "auto",
    fuel: "dau",
    pricePerDayVnd: 1_800_000,
    driverOption: "co-tai-xe",
    regionSlugs: ["mien-bac", "tay-nguyen"],
    image: IMG_SUV,
    blurb: "",
    features: [],
    b2bCapable: true,
  },
  {
    id: 5,
    slug: "hyundai-custin",
    name: "Hyundai Custin",
    brand: "Hyundai",
    category: "suv",
    seats: 7,
    luggageCapacity: 4,
    transmission: "auto",
    fuel: "xang",
    pricePerDayVnd: 1_600_000,
    driverOption: "co-tai-xe",
    regionSlugs: ["tay-nguyen", "mien-trung"],
    image: IMG_SUV,
    blurb: "",
    features: [],
    b2bCapable: true,
  },
  {
    id: 6,
    slug: "ford-everest",
    name: "Ford Everest",
    brand: "Ford",
    category: "suv",
    seats: 7,
    luggageCapacity: 5,
    transmission: "auto",
    fuel: "dau",
    pricePerDayVnd: 2_200_000,
    driverOption: "co-tai-xe",
    regionSlugs: ["mien-bac", "tay-nguyen", "mien-nam"],
    image: IMG_SUV,
    blurb: "",
    features: [],
    b2bCapable: true,
  },

  // Vans
  {
    id: 7,
    slug: "toyota-innova",
    name: "Toyota Innova Cross",
    brand: "Toyota",
    category: "van",
    seats: 8,
    luggageCapacity: 5,
    transmission: "auto",
    fuel: "hybrid",
    pricePerDayVnd: 1_500_000,
    driverOption: "co-tai-xe",
    regionSlugs: ["tay-nguyen", "mien-trung", "mien-nam"],
    image: IMG_VAN,
    blurb: "",
    features: [],
    b2bCapable: true,
  },
  {
    id: 8,
    slug: "hyundai-solati",
    name: "Hyundai Solati",
    brand: "Hyundai",
    category: "van",
    seats: 12,
    luggageCapacity: 8,
    transmission: "manual",
    fuel: "dau",
    pricePerDayVnd: 2_000_000,
    driverOption: "co-tai-xe",
    regionSlugs: ["tay-nguyen", "mien-bac", "mien-trung", "mien-nam"],
    image: IMG_VAN,
    blurb: "",
    features: [],
    b2bCapable: true,
  },
  {
    id: 9,
    slug: "ford-transit",
    name: "Ford Transit",
    brand: "Ford",
    category: "van",
    seats: 16,
    luggageCapacity: 10,
    transmission: "manual",
    fuel: "dau",
    pricePerDayVnd: 2_400_000,
    driverOption: "co-tai-xe",
    regionSlugs: ["tay-nguyen", "mien-bac", "mien-trung", "mien-nam"],
    image: IMG_VAN,
    blurb: "",
    features: [],
    b2bCapable: true,
  },

  // Minibuses
  {
    id: 10,
    slug: "mercedes-sprinter",
    name: "Mercedes-Benz Sprinter",
    brand: "Mercedes-Benz",
    category: "minibus",
    seats: 19,
    luggageCapacity: 12,
    transmission: "auto",
    fuel: "dau",
    pricePerDayVnd: 3_500_000,
    driverOption: "co-tai-xe",
    regionSlugs: ["tay-nguyen", "mien-bac", "mien-trung", "mien-nam"],
    image: IMG_MINIBUS,
    blurb: "",
    features: [],
    b2bCapable: true,
  },
  {
    id: 11,
    slug: "samco-county",
    name: "Samco County",
    brand: "Samco",
    category: "minibus",
    seats: 24,
    luggageCapacity: 15,
    transmission: "manual",
    fuel: "dau",
    pricePerDayVnd: 3_000_000,
    driverOption: "co-tai-xe",
    regionSlugs: ["tay-nguyen", "mien-bac", "mien-trung", "mien-nam"],
    image: IMG_MINIBUS,
    blurb: "",
    features: [],
    b2bCapable: true,
  },

  // Buses
  {
    id: 12,
    slug: "hyundai-county-29",
    name: "Hyundai County",
    brand: "Hyundai",
    category: "bus",
    seats: 29,
    luggageCapacity: 20,
    transmission: "auto",
    fuel: "dau",
    pricePerDayVnd: 4_500_000,
    driverOption: "co-tai-xe",
    regionSlugs: ["tay-nguyen", "mien-bac", "mien-trung", "mien-nam"],
    image: IMG_BUS,
    blurb: "",
    features: [],
    b2bCapable: true,
  },
  {
    id: 13,
    slug: "hyundai-universe-45",
    name: "Hyundai Universe",
    brand: "Hyundai",
    category: "bus",
    seats: 45,
    luggageCapacity: 30,
    transmission: "manual",
    fuel: "dau",
    pricePerDayVnd: 6_500_000,
    driverOption: "co-tai-xe",
    regionSlugs: ["tay-nguyen", "mien-bac", "mien-trung", "mien-nam"],
    image: IMG_BUS,
    blurb: "",
    features: [],
    b2bCapable: true,
  },
  {
    id: 14,
    slug: "thaco-kinglong-35",
    name: "Thaco Kinglong",
    brand: "Thaco",
    category: "bus",
    seats: 35,
    luggageCapacity: 25,
    transmission: "manual",
    fuel: "dau",
    pricePerDayVnd: 5_200_000,
    driverOption: "co-tai-xe",
    regionSlugs: ["tay-nguyen", "mien-bac", "mien-trung", "mien-nam"],
    image: IMG_BUS,
    blurb: "",
    features: [],
    b2bCapable: true,
  },

  // Pickups
  {
    id: 15,
    slug: "ford-ranger",
    name: "Ford Ranger Wildtrak",
    brand: "Ford",
    category: "pickup",
    seats: 5,
    luggageCapacity: 8,
    transmission: "auto",
    fuel: "dau",
    pricePerDayVnd: 2_000_000,
    driverOption: "co-tai-xe",
    regionSlugs: ["tay-nguyen", "mien-bac"],
    image: IMG_PICKUP,
    blurb: "",
    features: [],
    b2bCapable: true,
  },
  {
    id: 16,
    slug: "mitsubishi-triton",
    name: "Mitsubishi Triton",
    brand: "Mitsubishi",
    category: "pickup",
    seats: 5,
    luggageCapacity: 8,
    transmission: "manual",
    fuel: "dau",
    pricePerDayVnd: 1_800_000,
    driverOption: "co-tai-xe",
    regionSlugs: ["tay-nguyen", "mien-bac"],
    image: IMG_PICKUP,
    blurb: "",
    features: [],
    b2bCapable: true,
  },
  {
    id: 17,
    slug: "kia-soluto",
    name: "Kia Soluto",
    brand: "Kia",
    category: "sedan",
    seats: 5,
    luggageCapacity: 3,
    transmission: "auto",
    fuel: "xang",
    pricePerDayVnd: 700_000,
    driverOption: "tu-lai",
    regionSlugs: ["tay-nguyen", "mien-nam"],
    image: IMG_SEDAN,
    blurb: "",
    features: [],
    b2bCapable: false,
  },
  {
    id: 18,
    slug: "vinfast-fadil",
    name: "VinFast Fadil",
    brand: "VinFast",
    category: "suv",
    seats: 5,
    luggageCapacity: 4,
    transmission: "auto",
    fuel: "xang",
    pricePerDayVnd: 900_000,
    driverOption: "tu-lai",
    regionSlugs: ["tay-nguyen", "mien-nam", "mien-trung"],
    image: IMG_SUV,
    blurb: "",
    features: [],
    b2bCapable: false,
  },
]

const vehicleMessageKeys: Record<string, { blurb: MessageKey; features: MessageKey; name?: MessageKey }> = {
  "toyota-vios": { blurb: "vehicleData.toyotaVios.blurb", features: "vehicleData.toyotaVios.features" },
  "hyundai-accent": { blurb: "vehicleData.hyundaiAccent.blurb", features: "vehicleData.hyundaiAccent.features" },
  "mazda-3": { blurb: "vehicleData.mazda3.blurb", features: "vehicleData.mazda3.features" },
  "toyota-fortuner": { blurb: "vehicleData.fortuner.blurb", features: "vehicleData.fortuner.features" },
  "hyundai-custin": { blurb: "vehicleData.custin.blurb", features: "vehicleData.custin.features" },
  "ford-everest": { blurb: "vehicleData.everest.blurb", features: "vehicleData.everest.features" },
  "toyota-innova": { blurb: "vehicleData.innova.blurb", features: "vehicleData.innova.features" },
  "hyundai-solati": { blurb: "vehicleData.solati.blurb", features: "vehicleData.solati.features" },
  "ford-transit": { blurb: "vehicleData.transit.blurb", features: "vehicleData.transit.features" },
  "mercedes-sprinter": { blurb: "vehicleData.sprinter.blurb", features: "vehicleData.sprinter.features" },
  "samco-county": { blurb: "vehicleData.samcoCounty.blurb", features: "vehicleData.samcoCounty.features" },
  "hyundai-county-29": {
    blurb: "vehicleData.hyundaiCounty.blurb",
    features: "vehicleData.hyundaiCounty.features",
    name: "vehicleData.name.hyundaiCounty",
  },
  "hyundai-universe-45": {
    blurb: "vehicleData.universe.blurb",
    features: "vehicleData.universe.features",
    name: "vehicleData.name.hyundaiUniverse",
  },
  "thaco-kinglong-35": {
    blurb: "vehicleData.kinglong.blurb",
    features: "vehicleData.kinglong.features",
    name: "vehicleData.name.thacoKinglong",
  },
  "ford-ranger": { blurb: "vehicleData.ranger.blurb", features: "vehicleData.ranger.features" },
  "mitsubishi-triton": { blurb: "vehicleData.triton.blurb", features: "vehicleData.triton.features" },
  "kia-soluto": { blurb: "vehicleData.solutoSelfDrive.blurb", features: "vehicleData.solutoSelfDrive.features" },
  "vinfast-fadil": { blurb: "vehicleData.fadil.blurb", features: "vehicleData.fadil.features" },
}

export const vehicles: Vehicle[] = vehicleData.map((vehicle) => {
  const keys = vehicleMessageKeys[vehicle.slug]
  return new Proxy(vehicle, {
    get(target, property, receiver) {
      if (property === "blurb") return translate(keys.blurb)
      if (property === "features") return translate(keys.features).split(" · ")
      if (property === "name" && keys.name) return translate(keys.name)
      return Reflect.get(target, property, receiver)
    },
  })
})
