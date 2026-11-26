import type {
  DriverOption,
  FuelType,
  Transmission,
  Vehicle,
  VehicleCategory,
} from "./carRental"
import { translate } from "@/i18n"
import type { MessageKey } from "@/i18n"

/**
 * Facet group configuration for the car rental catalogue.
 *
 * Mirrors the pattern in `filters.ts`: each group declares how its options
 * test a vehicle, so the filter engine stays generic.
 */

/** Keys used in the URL. Region lives outside this list, in its own strip. */
export type CarFacetKey =
  | "category"
  | "seats"
  | "transmission"
  | "fuel"
  | "driver"
  | "price"
  | "b2b"

export type CarFacetOption = {
  /** Stable value written to the URL. */
  value: string
  /** Vietnamese label. */
  label: string
  /** Whether a given vehicle satisfies this option. */
  matches: (vehicle: Vehicle) => boolean
}

export type CarFacetGroup = {
  key: CarFacetKey
  label: string
  mode: "single" | "multiple"
  options: CarFacetOption[]
}

const categoryLabelKeys: Record<VehicleCategory, MessageKey> = {
  sedan: "carFilter.category.sedan",
  suv: "carFilter.category.suvMpv",
  van: "carFilter.category.van",
  minibus: "carFilter.category.minibus",
  bus: "carFilter.category.bus",
  pickup: "carFilter.category.pickup",
}

const transmissionLabelKeys: Record<Transmission, MessageKey> = {
  auto: "carFilter.automatic",
  manual: "carFilter.manual",
}

const fuelLabelKeys: Record<FuelType, MessageKey> = {
  xang: "carFilter.petrol",
  dau: "carFilter.diesel",
  dien: "carFilter.electric",
  hybrid: "carFilter.hybrid",
}

const driverLabelKeys: Record<DriverOption, MessageKey> = {
  "co-tai-xe": "carFilter.withDriver",
  "tu-lai": "carFilter.selfDrive",
}

/** Public label lookups, reused by cards and chips. */
export function categoryLabel(category: string): string {
  const key = categoryLabelKeys[category as VehicleCategory]
  return key ? translate(key) : category
}

export function transmissionLabel(transmission: string): string {
  const key = transmissionLabelKeys[transmission as Transmission]
  return key ? translate(key) : transmission
}

export function fuelLabel(fuel: string): string {
  const key = fuelLabelKeys[fuel as FuelType]
  return key ? translate(key) : fuel
}

export function driverLabel(driver: string): string {
  const key = driverLabelKeys[driver as DriverOption]
  return key ? translate(key) : driver
}

export const carFacetGroups: CarFacetGroup[] = [
  {
    key: "category",
    get label() { return translate("carFilter.category") },
    mode: "multiple",
    options: (Object.keys(categoryLabelKeys) as VehicleCategory[]).map(
      (category) => ({
        value: category,
        get label() { return categoryLabel(category) },
        matches: (v) => v.category === category,
      }),
    ),
  },
  {
    key: "seats",
    get label() { return translate("carFilter.seats") },
    mode: "multiple",
    options: [
      {
        value: "4-5",
        get label() { return translate("carFilter.seats4to5") },
        matches: (v) => v.seats <= 5,
      },
      {
        value: "7-8",
        get label() { return translate("carFilter.seats7to8") },
        matches: (v) => v.seats >= 6 && v.seats <= 8,
      },
      {
        value: "12-16",
        get label() { return translate("carFilter.seats12to16") },
        matches: (v) => v.seats >= 9 && v.seats <= 16,
      },
      {
        value: "19+",
        get label() { return translate("carFilter.seats19plus") },
        matches: (v) => v.seats >= 19,
      },
    ],
  },
  {
    key: "transmission",
    get label() { return translate("carFilter.transmission") },
    mode: "single",
    options: (Object.keys(transmissionLabelKeys) as Transmission[]).map(
      (transmission) => ({
        value: transmission,
        get label() { return transmissionLabel(transmission) },
        matches: (v) => v.transmission === transmission,
      }),
    ),
  },
  {
    key: "fuel",
    get label() { return translate("carFilter.fuel") },
    mode: "multiple",
    options: (Object.keys(fuelLabelKeys) as FuelType[]).map((fuel) => ({
      value: fuel,
      get label() { return fuelLabel(fuel) },
      matches: (v) => v.fuel === fuel,
    })),
  },
  {
    key: "driver",
    get label() { return translate("carFilter.driver") },
    mode: "single",
    options: (Object.keys(driverLabelKeys) as DriverOption[]).map((driver) => ({
      value: driver,
      get label() { return driverLabel(driver) },
      matches: (v) => v.driverOption === driver,
    })),
  },
  {
    key: "price",
    get label() { return translate("carFilter.pricePerDay") },
    mode: "multiple",
    options: [
      {
        value: "duoi-1",
        get label() { return translate("carFilter.underOneMillion") },
        matches: (v) => v.pricePerDayVnd < 1_000_000,
      },
      {
        value: "1-2",
        get label() { return translate("carFilter.oneToTwoMillion") },
        matches: (v) =>
          v.pricePerDayVnd >= 1_000_000 && v.pricePerDayVnd < 2_000_000,
      },
      {
        value: "2-4",
        get label() { return translate("carFilter.twoToFourMillion") },
        matches: (v) =>
          v.pricePerDayVnd >= 2_000_000 && v.pricePerDayVnd < 4_000_000,
      },
      {
        value: "tren-4",
        get label() { return translate("carFilter.overFourMillion") },
        matches: (v) => v.pricePerDayVnd >= 4_000_000,
      },
    ],
  },
  {
    key: "b2b",
    get label() { return translate("carFilter.largeGroup") },
    mode: "single",
    options: [
      {
        value: "co",
        get label() { return translate("carFilter.b2b") },
        matches: (v) => v.b2bCapable,
      },
    ],
  },
]

const carFacetGroupByKey = new Map<string, CarFacetGroup>(
  carFacetGroups.map((group) => [group.key, group]),
)

export function findCarFacetGroup(key: string): CarFacetGroup | undefined {
  return carFacetGroupByKey.get(key)
}

/** Label for an option value inside a group, used by active-filter chips. */
export function carFacetOptionLabel(groupKey: string, value: string): string {
  const option = carFacetGroupByKey
    .get(groupKey)
    ?.options.find((candidate) => candidate.value === value)
  return option?.label ?? value
}
