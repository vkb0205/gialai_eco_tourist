import { tourGroups } from "./tours"
import type { Difficulty, Theme, Tour, ExploreTourGroup } from "./tours"
import { translate } from "@/i18n"
import type { MessageKey } from "@/i18n"

/**
 * Facet group configuration.
 *
 * Each group declares how its options test a tour, so the filter engine can
 * stay generic: it never needs to know what "duration band" means, only how to
 * ask a group whether a tour matches an option.
 */

/** Keys used in the URL. Region lives outside this list, in its own strip. */
export type FacetKey =
  | "theme"
  | "duration"
  | "price"
  | "difficulty"
  | "season"
  | "group"
  | "tourGroup"
  | "destination"
  | "special"

export type FacetOption = {
  /** Stable value written to the URL. */
  value: string
  /** Label in the active language. */
  readonly label: string
  /** Whether a given tour satisfies this option. */
  matches: (tour: Tour) => boolean
}

export type FacetGroup = {
  key: FacetKey
  readonly label: string
  /**
   * `multiple` lets options inside the group combine as OR (FR-004).
   * `single` restricts the group to one active option at a time.
   */
  mode: "single" | "multiple"
  options: FacetOption[]
}

const themeLabels: Record<Theme, MessageKey> = {
  trekking: "home.theme.trekking",
  "van-hoa": "filter.theme.culture",
  "thien-nhien": "filter.theme.nature",
  "phieu-luu": "filter.theme.adventure",
  "am-thuc": "filter.theme.food",
  "bien-dao": "filter.theme.islands",
}

const difficultyLabels: Record<Difficulty, MessageKey> = {
  de: "filter.difficulty.easy",
  vua: "filter.difficulty.moderate",
  kho: "filter.difficulty.challenging",
}

/** Public label lookups, reused by cards and chips so wording never diverges. */
export function themeLabel(theme: string): string {
  const key = themeLabels[theme as Theme]
  return key ? translate(key) : theme
}

export function difficultyLabel(difficulty: string): string {
  const key = difficultyLabels[difficulty as Difficulty]
  return key ? translate(key) : difficulty
}

const seasonMonths: Record<string, number[]> = {
  xuan: [1, 2, 3],
  he: [4, 5, 6],
  thu: [7, 8, 9],
  dong: [10, 11, 12],
}

const seasonLabels: Record<string, MessageKey> = {
  xuan: "filter.season.spring",
  he: "filter.season.summer",
  thu: "filter.season.autumn",
  dong: "filter.season.winter",
}

export const facetGroups: FacetGroup[] = [
  {
    key: "theme",
    get label() { return translate("filter.themeHeading") },
    mode: "multiple",
    options: (Object.keys(themeLabels) as Theme[]).map((theme) => ({
      value: theme,
      get label() { return translate(themeLabels[theme]) },
      matches: (tour) => tour.theme === theme,
    })),
  },
  {
    key: "duration",
    get label() { return translate("filter.durationHeading") },
    mode: "multiple",
    options: [
      {
        value: "1",
        get label() { return translate("filter.duration.oneDay") },
        matches: (tour) => tour.durationDays === 1,
      },
      {
        value: "2-3",
        get label() { return translate("filter.duration.twoToThree") },
        matches: (tour) => tour.durationDays >= 2 && tour.durationDays <= 3,
      },
      {
        value: "4+",
        get label() { return translate("filter.duration.fourPlus") },
        matches: (tour) => tour.durationDays >= 4,
      },
    ],
  },
  {
    key: "price",
    get label() { return translate("filter.priceHeading") },
    mode: "multiple",
    options: [
      {
        value: "duoi-1",
        get label() { return translate("filter.price.underOneMillion") },
        matches: (tour) =>
          tour.priceVnd !== null && tour.priceVnd < 1_000_000,
      },
      {
        value: "1-2",
        get label() { return translate("filter.price.oneToTwoMillion") },
        matches: (tour) =>
          tour.priceVnd !== null &&
          tour.priceVnd >= 1_000_000 &&
          tour.priceVnd < 2_000_000,
      },
      {
        value: "2-4",
        get label() { return translate("filter.price.twoToFourMillion") },
        matches: (tour) =>
          tour.priceVnd !== null &&
          tour.priceVnd >= 2_000_000 &&
          tour.priceVnd < 4_000_000,
      },
      {
        value: "tren-4",
        get label() { return translate("filter.price.overFourMillion") },
        matches: (tour) =>
          tour.priceVnd !== null && tour.priceVnd >= 4_000_000,
      },
    ],
  },
  {
    key: "difficulty",
    get label() { return translate("filter.difficultyHeading") },
    mode: "multiple",
    options: (Object.keys(difficultyLabels) as Difficulty[]).map(
      (difficulty) => ({
        value: difficulty,
        get label() { return translate(difficultyLabels[difficulty]) },
        matches: (tour) => tour.difficulty === difficulty,
      }),
    ),
  },
  {
    key: "season",
    get label() { return translate("filter.seasonHeading") },
    mode: "multiple",
    options: Object.keys(seasonMonths).map((season) => ({
      value: season,
      get label() { return translate(seasonLabels[season]) },
      matches: (tour) =>
        tour.departureMonths.some((month) =>
          seasonMonths[season].includes(month),
        ),
    })),
  },
  {
    key: "group",
    get label() { return translate("filter.groupHeading") },
    mode: "multiple",
    options: [
      {
        value: "rat-nho",
        get label() { return translate("filter.group.upToEight") },
        matches: (tour) => tour.groupMax !== null && tour.groupMax <= 8,
      },
      {
        value: "nho",
        get label() { return translate("filter.group.nineToTwelve") },
        matches: (tour) =>
          tour.groupMax !== null &&
          tour.groupMax > 8 &&
          tour.groupMax <= 12,
      },
      {
        value: "vua",
        get label() { return translate("filter.group.thirteenPlus") },
        matches: (tour) => tour.groupMax !== null && tour.groupMax > 12,
      },
    ],
  },
  {
    key: "tourGroup",
    get label() { return translate("filter.typeHeading") },
    mode: "single",
    options: (Object.keys(tourGroups) as ExploreTourGroup[]).map(
      (value) => {
        const group = tourGroups[value]
        const specialCategory = group.values[0]
        return {
          value,
          get label() { return group.label },
          matches: (tour: Tour) => value === "domestic"
            ? tour.tourGroup === "domestic"
            : value === "international"
              ? tour.tourGroup === "international"
              : tour.tourGroup === "special" && tour.category === specialCategory,
        }
      },
    ),
  },
  {
    key: "destination",
    get label() { return translate("filter.destinationHeading") },
    mode: "multiple",
    options: (
      [
        ["thai-lan", "filter.destination.thailand"],
        ["campuchia", "filter.destination.cambodia"],
        ["lao", "filter.destination.laos"],
        ["singapore", "filter.destination.singapore"],
        ["malaysia", "filter.destination.malaysia"],
        ["han-quoc", "filter.destination.korea"],
        ["nhat-ban", "filter.destination.japan"],
        ["trung-quoc", "filter.destination.china"],
        ["sri-lanka", "filter.destination.sriLanka"],
        ["indonesia", "filter.destination.indonesia"],
        ["bali", "filter.destination.bali"],
        ["myanmar", "filter.destination.myanmar"],
        ["mong-co", "filter.destination.mongolia"],
        ["my", "filter.destination.us"],
        ["phap", "filter.destination.france"],
        ["duc", "filter.destination.germany"],
        ["bi", "filter.destination.belgium"],
        ["ha-lan", "filter.destination.netherlands"],
      ] as [string, MessageKey][]
    ).map(([value, key]) => ({
      value,
      get label() { return translate(key) },
      matches: (tour) =>
        tour.tourGroup === "international" && destinationNames(value).some((name) => normalized(tour.category) === normalized(name)),
    })),
  },
]

const destinationAliases: Record<string, string[]> = {
  "thai-lan": ["Thái Lan", "Thailand"],
  campuchia: ["Campuchia", "Cambodia"],
  lao: ["Lào", "Laos"],
  singapore: ["Singapore"],
  malaysia: ["Malaysia"],
  "han-quoc": ["Hàn Quốc", "South Korea", "Korea"],
  "nhat-ban": ["Nhật Bản", "Japan"],
  "trung-quoc": ["Trung Quốc", "China"],
  "sri-lanka": ["Sri Lanka"],
  indonesia: ["Indonesia"],
  bali: ["Bali"],
  myanmar: ["Myanmar"],
  "mong-co": ["Mông Cổ", "Mongolia"],
  my: ["Mỹ", "USA", "United States", "United States of America"],
  phap: ["Pháp", "France"],
  duc: ["Đức", "Germany"],
  bi: ["Bỉ", "Belgium"],
  "ha-lan": ["Hà Lan", "Netherlands", "The Netherlands"],
}

function destinationNames(slug: string): string[] {
  return destinationAliases[slug] ?? []
}

function normalized(value: string): string {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase().trim()
}

const facetGroupByKey = new Map<string, FacetGroup>(
  facetGroups.map((group) => [group.key, group]),
)

export function findFacetGroup(key: string): FacetGroup | undefined {
  return facetGroupByKey.get(key)
}

/** Label for an option value inside a group, used by the active-filter chips. */
export function facetOptionLabel(groupKey: string, value: string): string {
  const option = facetGroupByKey
    .get(groupKey)
    ?.options.find((candidate) => candidate.value === value)
  return option?.label ?? value
}
