import { SLUG_PATTERN, type Bi, type TourForm } from "@/admin/data/tourEditor"

export type Errors = Record<string, string>

const isWhole = (value: string) => /^\d+$/.test(value.trim())
const isNumber = (value: string) => /^\d+(\.\d+)?$/.test(value.trim())
const blank = (value: string) => value.trim() === ""

/** Client-side checks; keys match the `fieldKey` of the matching input. */
export function validateTour(form: TourForm): Errors {
  const errors: Errors = {}

  if (blank(form.title.vi)) errors.title = "Nhập tiêu đề tour."
  if (blank(form.slug)) errors.slug = "Nhập slug (đường dẫn)."
  else if (!SLUG_PATTERN.test(form.slug.trim())) {
    errors.slug = "Slug chỉ gồm chữ thường không dấu, số và dấu gạch ngang (ví dụ: pleiku-kon-tum)."
  }
  if (blank(form.summary.vi)) errors.summary = "Nhập tóm tắt tour."
  if (!form.categoryCode) errors.categoryCode = "Chọn loại tour."
  if (!form.regionSlug) errors.regionSlug = "Chọn khu vực."
  if (blank(form.durationDays)) errors.durationDays = "Nhập số ngày."
  else if (!isWhole(form.durationDays) || Number(form.durationDays) < 1) errors.durationDays = "Số ngày phải là số nguyên từ 1 trở lên."
  if (!blank(form.durationNights) && !isWhole(form.durationNights)) errors.durationNights = "Số đêm phải là số nguyên không âm."
  if (!blank(form.groupMax) && (!isWhole(form.groupMax) || Number(form.groupMax) < 1)) {
    errors.groupMax = "Số khách tối đa phải là số nguyên từ 1 trở lên."
  }
  if (!blank(form.sortOrder) && !/^-?\d+$/.test(form.sortOrder.trim())) errors.sortOrder = "Thứ tự hiển thị phải là số nguyên."

  form.routeStops.forEach((stop) => {
    if (!stop.destinationId) errors[`stop.${stop.key}`] = "Chọn điểm đến."
  })

  form.prices.forEach((price) => {
    const k = `price.${price.key}`
    if (price.mode === "amount" && blank(price.amount)) errors[`${k}.amount`] = "Nhập số tiền."
    if (!blank(price.minGuests) && (!isWhole(price.minGuests) || Number(price.minGuests) < 1)) {
      errors[`${k}.minGuests`] = "Phải là số nguyên từ 1."
    }
    if (!blank(price.maxGuests) && (!isWhole(price.maxGuests) || Number(price.maxGuests) < 1)) {
      errors[`${k}.maxGuests`] = "Phải là số nguyên từ 1."
    } else if (!blank(price.minGuests) && !blank(price.maxGuests) && Number(price.maxGuests) < Number(price.minGuests)) {
      errors[`${k}.maxGuests`] = "Tối đa phải lớn hơn hoặc bằng tối thiểu."
    }
    if (price.validFrom && price.validUntil && price.validUntil < price.validFrom) {
      errors[`${k}.validUntil`] = "Ngày kết thúc phải sau ngày bắt đầu."
    }
  })
  if (form.prices.length > 0 && form.prices.filter((price) => price.isCard).length !== 1) {
    errors.cardPrice = "Chọn đúng một mức giá làm giá thẻ."
  }

  form.childRules.forEach((rule) => {
    const k = `rule.${rule.key}`
    if (!blank(rule.minAge) && !isNumber(rule.minAge)) errors[`${k}.minAge`] = "Nhập số không âm."
    if (!blank(rule.maxAge) && !isNumber(rule.maxAge)) errors[`${k}.maxAge`] = "Nhập số không âm."
    else if (!blank(rule.minAge) && !blank(rule.maxAge) && isNumber(rule.minAge) && Number(rule.maxAge) < Number(rule.minAge)) {
      errors[`${k}.maxAge`] = "Tuổi tối đa phải lớn hơn hoặc bằng tuổi tối thiểu."
    }
    if (rule.method === "percent_of_adult") {
      if (blank(rule.percent) || !isNumber(rule.percent) || Number(rule.percent) > 100) {
        errors[`${k}.percent`] = "Nhập phần trăm từ 0 đến 100."
      }
    }
    if (rule.method === "fixed_amount" && blank(rule.amount)) errors[`${k}.amount`] = "Nhập số tiền."
  })

  form.days.forEach((day) => {
    if (blank(day.title.vi)) errors[`day.${day.key}.title`] = "Nhập tiêu đề cho ngày này."
    day.items.forEach((item) => {
      const k = `item.${item.key}`
      if (blank(item.title.vi)) errors[`${k}.title`] = "Nhập tên hoạt động."
      if (item.start && item.end && item.end < item.start) errors[`${k}.end`] = "Giờ kết thúc phải sau giờ bắt đầu."
    })
  })

  return errors
}

/** Every bilingual text in the form, with whether English is still missing. */
export function bilingualFields(form: TourForm): Bi[] {
  const list: Bi[] = [
    form.title, form.summary, form.groupLabel, form.departureText, form.impact, form.childNote,
    form.accommodation, form.transport, form.surcharge, form.cancellation,
  ]
  for (const stop of form.routeStops) list.push(stop.label)
  for (const price of form.prices) list.push(price.condition)
  for (const rule of form.childRules) list.push(rule.description)
  for (const day of form.days) {
    list.push(day.title, day.accommodation)
    for (const item of day.items) list.push(item.timeLabel, item.title, item.description)
  }
  for (const service of form.services) list.push(service.text)
  for (const highlight of form.highlights) list.push(highlight.text)
  for (const image of form.images) list.push(image.alt)
  return list
}

export function countMissingEnglish(form: TourForm): number {
  return bilingualFields(form).filter((field) => field.vi.trim() !== "" && field.en.trim() === "").length
}
