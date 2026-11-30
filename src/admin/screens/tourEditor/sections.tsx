import { useRef, useState, type Dispatch, type SetStateAction } from "react"
import { useToast } from "@/admin/components/Toast"
import {
  bi,
  digitsOnly,
  groupDigits,
  imageUrl,
  MAX_IMAGE_BYTES,
  slugify,
  SLUG_PATTERN,
  uid,
  uploadTourImage,
  type ChildMethod,
  type Difficulty,
  type Lookups,
  type TourForm,
} from "@/admin/data/tourEditor"
import type { Errors } from "@/admin/screens/tourEditor/validate"
import {
  addCls,
  BiField,
  buttonCls,
  Chip,
  DestinationSelect,
  Field,
  focusRing,
  inputCls,
  move,
  patchAt,
  removeAt,
  RowControls,
  Section,
  SelectField,
  SubHeading,
  TextField,
} from "@/admin/screens/tourEditor/ui"

export type SectionProps = {
  form: TourForm
  setForm: Dispatch<SetStateAction<TourForm>>
  errors: Errors
  lookups: Lookups
}

const MONTHS = Array.from({ length: 12 }, (_, index) => index + 1)
const DIFFICULTIES: { value: Difficulty; label: string }[] = [
  { value: "de", label: "Dễ" },
  { value: "vua", label: "Vừa" },
  { value: "kho", label: "Khó" },
  { value: "", label: "Không đặt" },
]

/* ------------------------------------------------------------ general */

export function GeneralSection({ form, setForm, errors, lookups }: SectionProps) {
  const patch = (next: Partial<TourForm>) => setForm((current) => ({ ...current, ...next }))
  const toOptions = <T,>(list: T[], value: (item: T) => string, label: (item: T) => string) =>
    list.map((item) => ({ value: value(item), label: label(item) }))

  return (
    <Section id="sec-info" title="Thông tin chung">
      <div className="grid gap-4 md:grid-cols-2">
        <BiField
          label="Tiêu đề tour"
          required
          value={form.title}
          error={errors.title}
          onChange={(title) =>
            setForm((current) => ({
              ...current,
              title,
              slug: !current.id && !current.slugTouched ? slugify(title.vi) : current.slug,
            }))
          }
        />
        <TextField
          label="Slug (đường dẫn)"
          required
          value={form.slug}
          error={errors.slug}
          hint={form.id ? "Đổi slug sẽ làm thay đổi liên kết công khai của tour." : "Tự tạo từ tiêu đề tiếng Việt, có thể chỉnh sửa."}
          onChange={(slug) => patch({ slug: slug.toLowerCase(), slugTouched: true })}
        />
      </div>
      <BiField label="Tóm tắt" required multiline rows={3} value={form.summary} error={errors.summary} onChange={(summary) => patch({ summary })} />

      <div className="grid gap-4 md:grid-cols-3">
        <SelectField
          label="Loại tour"
          required
          value={form.categoryCode}
          error={errors.categoryCode}
          placeholder="— Chọn loại tour —"
          options={toOptions(lookups.categories, (c) => c.code, (c) => c.label)}
          onChange={(categoryCode) => patch({ categoryCode })}
        />
        <SelectField
          label="Khu vực"
          required
          value={form.regionSlug}
          error={errors.regionSlug}
          placeholder="— Chọn khu vực —"
          options={toOptions(lookups.regions, (r) => r.slug, (r) => r.name)}
          onChange={(regionSlug) => patch({ regionSlug })}
        />
        <SelectField
          label="Chủ đề"
          value={form.theme}
          placeholder="— Không đặt —"
          options={toOptions(lookups.themes, (t) => t.code, (t) => t.label)}
          onChange={(theme) => patch({ theme })}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <TextField label="Số ngày" required inputMode="numeric" suffix="ngày" value={form.durationDays} error={errors.durationDays} onChange={(value) => patch({ durationDays: digitsOnly(value) })} />
        <TextField label="Số đêm" inputMode="numeric" suffix="đêm" value={form.durationNights} error={errors.durationNights} onChange={(value) => patch({ durationNights: digitsOnly(value) })} />
        <TextField label="Số khách tối đa" inputMode="numeric" suffix="khách" value={form.groupMax} error={errors.groupMax} onChange={(value) => patch({ groupMax: digitsOnly(value) })} />
        <div className="grid content-start gap-1.5">
          <span className="text-sm font-semibold">Độ khó</span>
          <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Độ khó">
            {DIFFICULTIES.map((option) => (
              <button
                key={option.label}
                type="button"
                role="radio"
                aria-checked={form.difficulty === option.value}
                onClick={() => patch({ difficulty: option.value })}
                className={`min-h-11 rounded-[2px] border px-3 text-sm font-semibold ${focusRing} ${form.difficulty === option.value ? "border-[#1f7a3a] bg-[#1f7a3a] text-white" : "border-[#c9d8cc] bg-white text-[#566259] hover:border-[#1f7a3a]"}`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <BiField label="Nhãn nhóm khách" value={form.groupLabel} placeholder="Ví dụ: Nhóm nhỏ tối đa 12 khách" onChange={(groupLabel) => patch({ groupLabel })} />
        <BiField label="Khởi hành" value={form.departureText} placeholder="Ví dụ: Hằng tuần, thứ Sáu" onChange={(departureText) => patch({ departureText })} />
      </div>
      <BiField label="Tác động môi trường" value={form.impact} onChange={(impact) => patch({ impact })} />

      <div className="grid gap-2">
        <SubHeading>Tháng khởi hành</SubHeading>
        <div className="flex flex-wrap gap-2">
          {MONTHS.map((month) => (
            <Chip
              key={month}
              label={`Tháng ${month}`}
              active={form.departureMonths.includes(month)}
              onClick={() =>
                patch({
                  departureMonths: form.departureMonths.includes(month)
                    ? form.departureMonths.filter((value) => value !== month)
                    : [...form.departureMonths, month],
                })
              }
            >
              T{month}
            </Chip>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
        <label className="flex min-h-11 items-center gap-3 text-sm font-semibold">
          <input type="checkbox" checked={form.featured} onChange={(event) => patch({ featured: event.target.checked })} className={`size-5 accent-[#1f7a3a] ${focusRing}`} />
          Nổi bật trên trang chủ
        </label>
        <TextField label="Thứ tự hiển thị" inputMode="numeric" className="w-40" value={form.sortOrder} error={errors.sortOrder} onChange={(sortOrder) => patch({ sortOrder: sortOrder.replace(/[^\d-]/g, "") })} />
      </div>

      <div className="grid gap-3">
        <div>
          <SubHeading>Tuyến điểm</SubHeading>
          <p className="text-xs text-[#5b675f]">Thứ tự các điểm đến chính; nhãn hiển thị là tuỳ chọn (để trống sẽ dùng tên điểm đến).</p>
        </div>
        {form.routeStops.map((stop, index) => (
          <div key={stop.key} className="grid gap-3 border border-[#e3eee6] bg-[#f7fbf8] p-3 md:grid-cols-[2rem_1fr_1fr_auto] md:items-start">
            <span className="grid size-8 place-items-center rounded-full bg-[#dcefe1] text-xs font-bold text-[#15602b]">{index + 1}</span>
            <DestinationSelect
              bare
              label={`Điểm đến ${index + 1}`}
              value={stop.destinationId}
              error={errors[`stop.${stop.key}`]}
              onChange={(destinationId) => patch({ routeStops: patchAt(form.routeStops, index, { destinationId }) })}
            />
            <BiField bare label={`Nhãn hiển thị điểm ${index + 1}`} placeholder="Nhãn hiển thị (tuỳ chọn)" value={stop.label} onChange={(label) => patch({ routeStops: patchAt(form.routeStops, index, { label }) })} />
            <RowControls
              index={index}
              length={form.routeStops.length}
              what={`điểm ${index + 1}`}
              onMove={(delta) => patch({ routeStops: move(form.routeStops, index, delta) })}
              onRemove={() => patch({ routeStops: removeAt(form.routeStops, index) })}
            />
          </div>
        ))}
        <div>
          <button type="button" className={addCls} onClick={() => patch({ routeStops: [...form.routeStops, { key: uid(), destinationId: "", label: bi() }] })}>
            + Thêm điểm
          </button>
        </div>
      </div>
    </Section>
  )
}

/* ------------------------------------------------------------- pricing */

export function PricingSection({ form, setForm, errors }: SectionProps) {
  const patch = (next: Partial<TourForm>) => setForm((current) => ({ ...current, ...next }))
  const setCard = (index: number) => patch({ prices: form.prices.map((price, i) => ({ ...price, isCard: i === index })) })

  function removePrice(index: number) {
    const remaining = removeAt(form.prices, index)
    if (remaining.length > 0 && !remaining.some((price) => price.isCard)) remaining[0] = { ...remaining[0], isCard: true }
    patch({ prices: remaining })
  }

  return (
    <Section id="sec-price" title="Giá" description="Giá thẻ là mức giá hiển thị trên danh sách tour của website.">
      <div className="grid gap-3" data-invalid={errors.cardPrice ? "true" : undefined}>
        {form.prices.length === 0 ? <p className="border border-dashed border-[#c9d8cc] p-4 text-sm text-[#5b675f]">Chưa có mức giá nào. Tour sẽ hiển thị "Liên hệ".</p> : null}
        {form.prices.map((price, index) => {
          const k = `price.${price.key}`
          const update = (next: Partial<typeof price>) => patch({ prices: patchAt(form.prices, index, next) })
          return (
            <fieldset key={price.key} className="grid gap-4 border border-[#e3eee6] bg-[#f7fbf8] p-4">
              <legend className="px-1 text-xs font-bold uppercase tracking-wide text-[#5b675f]">Mức giá {index + 1}</legend>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <label className="flex min-h-10 items-center gap-2 text-sm font-semibold">
                  <input type="radio" name="card-price" checked={price.isCard} onChange={() => setCard(index)} className={`size-5 accent-[#1f7a3a] ${focusRing}`} />
                  Giá thẻ (hiển thị trên danh sách)
                </label>
                <RowControls index={index} length={form.prices.length} what={`mức giá ${index + 1}`} onMove={(delta) => patch({ prices: move(form.prices, index, delta) })} onRemove={() => removePrice(index)} />
              </div>
              <div className="grid gap-4 md:grid-cols-4">
                <SelectField
                  label="Hình thức"
                  value={price.mode}
                  options={[{ value: "amount", label: "Số tiền cố định" }, { value: "contact", label: "Liên hệ" }]}
                  onChange={(mode) => update({ mode: mode as "amount" | "contact" })}
                />
                {price.mode === "amount" ? (
                  <TextField label="Giá (VND)" inputMode="numeric" suffix="₫" value={groupDigits(price.amount)} error={errors[`${k}.amount`]} onChange={(value) => update({ amount: digitsOnly(value) })} />
                ) : (
                  <div className="self-end pb-3 text-sm text-[#5b675f]">Khách liên hệ để báo giá.</div>
                )}
                <SelectField
                  label="Cơ sở tính"
                  value={price.basis}
                  options={[{ value: "per_person", label: "Mỗi người" }, { value: "per_group", label: "Mỗi đoàn" }]}
                  onChange={(basis) => update({ basis: basis as "per_person" | "per_group" })}
                />
                <div className="grid grid-cols-2 gap-2">
                  <TextField label="Khách tối thiểu" inputMode="numeric" value={price.minGuests} error={errors[`${k}.minGuests`]} onChange={(value) => update({ minGuests: digitsOnly(value) })} />
                  <TextField label="Khách tối đa" inputMode="numeric" value={price.maxGuests} error={errors[`${k}.maxGuests`]} onChange={(value) => update({ maxGuests: digitsOnly(value) })} />
                </div>
              </div>
              <div className="grid gap-4 md:grid-cols-[180px_180px_1fr]">
                <TextField label="Hiệu lực từ" type="date" value={price.validFrom} onChange={(validFrom) => update({ validFrom })} />
                <TextField label="Hiệu lực đến" type="date" value={price.validUntil} error={errors[`${k}.validUntil`]} onChange={(validUntil) => update({ validUntil })} />
                <BiField label="Điều kiện" multiline rows={2} value={price.condition} onChange={(condition) => update({ condition })} />
              </div>
            </fieldset>
          )
        })}
        {errors.cardPrice ? <p className="text-xs font-semibold text-[#b42318]" role="alert">{errors.cardPrice}</p> : null}
        <div>
          <button
            type="button"
            className={addCls}
            onClick={() =>
              patch({
                prices: [
                  ...form.prices,
                  {
                    key: uid(), mode: "amount", amount: "", basis: "per_person", minGuests: "", maxGuests: "",
                    validFrom: "", validUntil: "", condition: bi(), isCard: form.prices.length === 0,
                    status: "published", verifiedAt: null,
                  },
                ],
              })
            }
          >
            + Thêm mức giá
          </button>
        </div>
      </div>

      <div className="grid gap-3">
        <SubHeading>Giá trẻ em</SubHeading>
        {form.childRules.map((rule, index) => {
          const k = `rule.${rule.key}`
          const update = (next: Partial<typeof rule>) => patch({ childRules: patchAt(form.childRules, index, next) })
          return (
            <div key={rule.key} className="grid gap-4 border border-[#e3eee6] bg-[#f7fbf8] p-4">
              <div className="grid gap-4 md:grid-cols-[1fr_1fr_1.4fr_1fr_auto] md:items-start">
                <TextField label="Từ tuổi" inputMode="decimal" value={rule.minAge} error={errors[`${k}.minAge`]} onChange={(minAge) => update({ minAge: minAge.replace(/[^\d.]/g, "") })} />
                <TextField label="Đến tuổi" inputMode="decimal" value={rule.maxAge} error={errors[`${k}.maxAge`]} onChange={(maxAge) => update({ maxAge: maxAge.replace(/[^\d.]/g, "") })} />
                <SelectField
                  label="Quy tắc"
                  value={rule.method}
                  options={[
                    { value: "free", label: "Miễn phí" },
                    { value: "percent_of_adult", label: "% giá người lớn" },
                    { value: "fixed_amount", label: "Số tiền cố định" },
                    { value: "contact", label: "Liên hệ" },
                  ]}
                  onChange={(method) => update({ method: method as ChildMethod })}
                />
                {rule.method === "percent_of_adult" ? (
                  <TextField label="Phần trăm" inputMode="decimal" suffix="%" value={rule.percent} error={errors[`${k}.percent`]} onChange={(percent) => update({ percent: percent.replace(/[^\d.]/g, "") })} />
                ) : rule.method === "fixed_amount" ? (
                  <TextField label="Số tiền (VND)" inputMode="numeric" suffix="₫" value={groupDigits(rule.amount)} error={errors[`${k}.amount`]} onChange={(value) => update({ amount: digitsOnly(value) })} />
                ) : (
                  <div />
                )}
                <div className="md:pt-7">
                  <RowControls index={index} length={form.childRules.length} what={`quy tắc ${index + 1}`} onMove={(delta) => patch({ childRules: move(form.childRules, index, delta) })} onRemove={() => patch({ childRules: removeAt(form.childRules, index) })} />
                </div>
              </div>
              <BiField label="Mô tả" value={rule.description} onChange={(description) => update({ description })} />
            </div>
          )
        })}
        <div>
          <button type="button" className={addCls} onClick={() => patch({ childRules: [...form.childRules, { key: uid(), minAge: "", maxAge: "", method: "percent_of_adult", percent: "", amount: "", description: bi() }] })}>
            + Thêm quy tắc giá trẻ em
          </button>
        </div>
        <BiField label="Ghi chú giá trẻ em" multiline rows={3} value={form.childNote} onChange={(childNote) => patch({ childNote })} />
      </div>
    </Section>
  )
}

/* ----------------------------------------------------------- itinerary */

export function ItinerarySection({ form, setForm, errors, lookups }: SectionProps) {
  const patch = (next: Partial<TourForm>) => setForm((current) => ({ ...current, ...next }))
  const updateDay = (index: number, next: Partial<TourForm["days"][number]>) => patch({ days: patchAt(form.days, index, next) })

  return (
    <Section id="sec-itinerary" title="Lịch trình" description={`${form.days.length} ngày, ${form.days.reduce((total, day) => total + day.items.length, 0)} hoạt động. Số ngày được đánh theo thứ tự.`}>
      {form.days.map((day, dayIndex) => (
        <div key={day.key} className="grid gap-4 border border-[#d3e5d7] bg-white p-4">
          <div className="grid gap-3 lg:grid-cols-[auto_1fr_260px_auto] lg:items-start">
            <span className="inline-flex min-h-11 items-center rounded-[2px] bg-[#1f7a3a] px-3 text-sm font-bold text-white">Ngày {dayIndex + 1}</span>
            <BiField bare label={`Tiêu đề ngày ${dayIndex + 1}`} placeholder="Tiêu đề ngày" value={day.title} error={errors[`day.${day.key}.title`]} onChange={(title) => updateDay(dayIndex, { title })} />
            <DestinationSelect bare label={`Nghỉ đêm ngày ${dayIndex + 1}`} placeholder="Nghỉ đêm: —" value={day.overnightId} onChange={(overnightId) => updateDay(dayIndex, { overnightId })} />
            <RowControls index={dayIndex} length={form.days.length} what={`ngày ${dayIndex + 1}`} onMove={(delta) => patch({ days: move(form.days, dayIndex, delta) })} onRemove={() => patch({ days: removeAt(form.days, dayIndex) })} />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold text-[#566259]">Bữa ăn</span>
            {lookups.meals.map((meal) => (
              <Chip
                key={meal.code}
                active={day.meals.includes(meal.code)}
                onClick={() => updateDay(dayIndex, { meals: day.meals.includes(meal.code) ? day.meals.filter((code) => code !== meal.code) : [...day.meals, meal.code] })}
              >
                {meal.label}
              </Chip>
            ))}
          </div>
          <BiField label="Lưu trú" multiline rows={2} value={day.accommodation} onChange={(accommodation) => updateDay(dayIndex, { accommodation })} />

          <div className="grid gap-3 bg-[#f7fbf8] p-3">
            {day.items.map((item, itemIndex) => {
              const k = `item.${item.key}`
              const updateItem = (next: Partial<typeof item>) => updateDay(dayIndex, { items: patchAt(day.items, itemIndex, next) })
              return (
                <div key={item.key} className="grid gap-3 border border-[#e3eee6] bg-white p-3 lg:grid-cols-[130px_130px_1fr_auto]">
                  <div className="grid gap-2">
                    <Field label="Bắt đầu"><input type="time" value={item.start} onChange={(event) => updateItem({ start: event.target.value })} className={inputCls} /></Field>
                  </div>
                  <Field label="Kết thúc" error={errors[`${k}.end`]}>
                    <input type="time" value={item.end} aria-invalid={errors[`${k}.end`] ? true : undefined} onChange={(event) => updateItem({ end: event.target.value })} className={inputCls} />
                  </Field>
                  <div className="grid gap-3">
                    <BiField label="Nhãn giờ" placeholder="Nhãn giờ (ví dụ: Buổi sáng)" value={item.timeLabel} onChange={(timeLabel) => updateItem({ timeLabel })} />
                    <BiField label="Tên hoạt động" required value={item.title} error={errors[`${k}.title`]} onChange={(title) => updateItem({ title })} />
                    <BiField label="Mô tả" multiline rows={2} value={item.description} onChange={(description) => updateItem({ description })} />
                    <DestinationSelect bare label={`Điểm đến hoạt động ${itemIndex + 1}`} placeholder="Điểm đến: —" value={item.destinationId} onChange={(destinationId) => updateItem({ destinationId })} />
                  </div>
                  <RowControls index={itemIndex} length={day.items.length} what={`hoạt động ${itemIndex + 1}`} onMove={(delta) => updateDay(dayIndex, { items: move(day.items, itemIndex, delta) })} onRemove={() => updateDay(dayIndex, { items: removeAt(day.items, itemIndex) })} />
                </div>
              )
            })}
            <div>
              <button type="button" className={addCls} onClick={() => updateDay(dayIndex, { items: [...day.items, { key: uid(), start: "", end: "", timeLabel: bi(), title: bi(), description: bi(), destinationId: "" }] })}>
                + Thêm hoạt động
              </button>
            </div>
          </div>
        </div>
      ))}
      <div>
        <button type="button" className={buttonCls} onClick={() => patch({ days: [...form.days, { key: uid(), title: bi(), overnightId: "", accommodation: bi(), meals: [], items: [] }] })}>
          + Thêm ngày
        </button>
      </div>
    </Section>
  )
}

/* -------------------------------------------------------------- images */

type UploadState = { total: number; done: number; failed: string[] } | null

export function ImagesSection({ form, setForm }: SectionProps) {
  const toast = useToast()
  const inputRef = useRef<HTMLInputElement>(null)
  const [upload, setUpload] = useState<UploadState>(null)
  const patch = (next: Partial<TourForm>) => setForm((current) => ({ ...current, ...next }))

  async function handleFiles(fileList: FileList | null) {
    const files = Array.from(fileList ?? [])
    if (inputRef.current) inputRef.current.value = ""
    if (files.length === 0) return
    if (!SLUG_PATTERN.test(form.slug.trim())) {
      toast.show("Hãy nhập slug hợp lệ trong mục Thông tin chung trước khi tải ảnh.", "error")
      return
    }
    const failed: string[] = []
    const accepted = files.filter((file) => {
      if (!file.type.startsWith("image/")) {
        failed.push(`${file.name}: không phải ảnh`)
        return false
      }
      if (file.size > MAX_IMAGE_BYTES) {
        failed.push(`${file.name}: lớn hơn 5 MB`)
        return false
      }
      return true
    })
    setUpload({ total: accepted.length, done: 0, failed })
    for (const file of accepted) {
      try {
        const path = await uploadTourImage(form.slug.trim(), file)
        setForm((current) => ({
          ...current,
          images: [...current.images, { key: uid(), path, alt: bi(), isCover: !current.images.some((image) => image.isCover) }],
        }))
      } catch {
        failed.push(`${file.name}: tải lên thất bại`)
      }
      setUpload((state) => (state ? { ...state, done: state.done + 1, failed: [...failed] } : state))
    }
    if (failed.length === 0) toast.show(`Đã tải lên ${accepted.length} ảnh. Nhớ bấm Lưu để gắn ảnh vào tour.`)
    else toast.show(`${failed.length} ảnh không tải được.`, "error")
    window.setTimeout(() => setUpload((state) => (state && state.done >= state.total && state.failed.length === 0 ? null : state)), 1500)
  }

  function removeImage(index: number) {
    const remaining = removeAt(form.images, index)
    if (remaining.length > 0 && !remaining.some((image) => image.isCover)) remaining[0] = { ...remaining[0], isCover: true }
    patch({ images: remaining })
  }

  return (
    <Section id="sec-images" title="Hình ảnh" description={`${form.images.length} ảnh. Ảnh có huy hiệu "Ảnh bìa" là ảnh đại diện; thứ tự ảnh theo vị trí. Xoá ảnh chỉ gỡ khỏi tour khi lưu, không xoá tệp trong kho.`}>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {form.images.map((image, index) => (
          <li key={image.key} className="grid content-start gap-2 border border-[#e3eee6] bg-white p-2">
            <div className="relative aspect-[4/3] bg-[#d4e6d9]">
              <img src={imageUrl(image.path) ?? undefined} alt={image.alt.vi} loading="lazy" className="size-full object-cover" />
              {image.isCover ? <span className="absolute left-2 top-2 bg-[#1f7a3a] px-2 py-0.5 text-xs font-bold text-white">Ảnh bìa</span> : null}
            </div>
            <BiField bare label={`Mô tả ảnh ${index + 1}`} placeholder="Mô tả ảnh (alt)" value={image.alt} onChange={(alt) => patch({ images: patchAt(form.images, index, { alt }) })} />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                disabled={image.isCover}
                onClick={() => patch({ images: form.images.map((item, i) => ({ ...item, isCover: i === index })) })}
                className={`${buttonCls} min-h-9 px-2 text-xs`}
              >
                {image.isCover ? "Đang là ảnh bìa" : "Đặt làm ảnh bìa"}
              </button>
              <RowControls index={index} length={form.images.length} what={`ảnh ${index + 1}`} onMove={(delta) => patch({ images: move(form.images, index, delta) })} onRemove={() => removeImage(index)} />
            </div>
          </li>
        ))}
        <li>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={upload !== null && upload.done < upload.total}
            className={`grid h-full min-h-40 w-full place-items-center border border-dashed border-[#9fc4a9] bg-[#f5fbf6] p-4 text-sm font-bold text-[#1f7a3a] hover:bg-[#eaf6ed] disabled:opacity-60 ${focusRing}`}
          >
            <span>↑ Tải ảnh lên<span className="mt-1 block text-xs font-normal text-[#5b675f]">Tối đa 5 MB mỗi ảnh</span></span>
          </button>
          <input ref={inputRef} type="file" accept="image/*" multiple hidden onChange={(event) => void handleFiles(event.target.files)} />
        </li>
      </ul>
      {upload ? (
        <div role="status" className="grid gap-2 text-sm">
          <div className="flex justify-between text-[#566259]">
            <span>{upload.done < upload.total ? "Đang tải lên…" : "Hoàn tất"}</span>
            <span>{upload.done}/{upload.total}</span>
          </div>
          <div className="h-2 bg-[#e3eee6]"><div className="h-full bg-[#1f7a3a] transition-all" style={{ width: `${upload.total === 0 ? 100 : (upload.done / upload.total) * 100}%` }} /></div>
          {upload.failed.length > 0 ? (
            <ul className="text-xs text-[#b42318]">{upload.failed.map((message) => <li key={message}>{message}</li>)}</ul>
          ) : null}
        </div>
      ) : null}
    </Section>
  )
}

/* ------------------------------------------------ services & highlights */

function ServiceColumn({ form, setForm, type, title, tone }: { form: TourForm; setForm: SectionProps["setForm"]; type: "included" | "excluded"; title: string; tone: string }) {
  const indexes = form.services.map((service, index) => (service.type === type ? index : -1)).filter((index) => index >= 0)
  const patch = (services: TourForm["services"]) => setForm((current) => ({ ...current, services }))

  function moveService(position: number, delta: number) {
    const a = indexes[position]
    const b = indexes[position + delta]
    if (b === undefined) return
    const next = [...form.services]
    ;[next[a], next[b]] = [next[b], next[a]]
    patch(next)
  }

  return (
    <div className="grid content-start gap-3">
      <h3 className={`text-sm font-bold ${tone}`}>{title}</h3>
      {indexes.map((formIndex, position) => {
        const service = form.services[formIndex]
        return (
          <div key={service.key} className="grid gap-2 sm:grid-cols-[1fr_auto] sm:items-start">
            <BiField bare label={`${title} dòng ${position + 1}`} value={service.text} onChange={(text) => patch(patchAt(form.services, formIndex, { text }))} />
            <RowControls index={position} length={indexes.length} what={`dòng ${position + 1}`} onMove={(delta) => moveService(position, delta)} onRemove={() => patch(removeAt(form.services, formIndex))} />
          </div>
        )
      })}
      <div>
        <button type="button" className={addCls} onClick={() => patch([...form.services, { key: uid(), type, text: bi() }])}>+ Thêm dòng</button>
      </div>
    </div>
  )
}

export function ServicesSection({ form, setForm }: SectionProps) {
  return (
    <Section id="sec-services" title="Bao gồm / Không bao gồm" description="Các dòng để trống sẽ bị bỏ qua khi lưu.">
      <div className="grid gap-8 md:grid-cols-2">
        <ServiceColumn form={form} setForm={setForm} type="included" title="Giá tour đã bao gồm" tone="text-[#15602b]" />
        <ServiceColumn form={form} setForm={setForm} type="excluded" title="Giá tour chưa bao gồm" tone="text-[#b42318]" />
      </div>
    </Section>
  )
}

export function HighlightsSection({ form, setForm }: SectionProps) {
  const patch = (highlights: TourForm["highlights"]) => setForm((current) => ({ ...current, highlights }))
  return (
    <Section id="sec-highlights" title="Điểm nổi bật" description="Các dòng để trống sẽ bị bỏ qua khi lưu.">
      {form.highlights.map((highlight, index) => (
        <div key={highlight.key} className="grid gap-2 sm:grid-cols-[1fr_auto] sm:items-start">
          <BiField bare label={`Điểm nổi bật ${index + 1}`} value={highlight.text} onChange={(text) => patch(patchAt(form.highlights, index, { text }))} />
          <RowControls index={index} length={form.highlights.length} what={`điểm nổi bật ${index + 1}`} onMove={(delta) => patch(move(form.highlights, index, delta))} onRemove={() => patch(removeAt(form.highlights, index))} />
        </div>
      ))}
      <div>
        <button type="button" className={addCls} onClick={() => patch([...form.highlights, { key: uid(), text: bi() }])}>+ Thêm điểm nổi bật</button>
      </div>
    </Section>
  )
}

/* ------------------------------------------------------------ policies */

export function PoliciesSection({ form, setForm }: SectionProps) {
  const patch = (next: Partial<TourForm>) => setForm((current) => ({ ...current, ...next }))
  return (
    <Section id="sec-policies" title="Chính sách">
      <div className="grid gap-4 md:grid-cols-2">
        <BiField label="Lưu trú" multiline rows={3} value={form.accommodation} onChange={(accommodation) => patch({ accommodation })} />
        <BiField label="Phương tiện" multiline rows={3} value={form.transport} onChange={(transport) => patch({ transport })} />
      </div>
      <BiField label="Phụ thu" multiline rows={3} value={form.surcharge} onChange={(surcharge) => patch({ surcharge })} />
      <BiField label="Chính sách hủy" multiline rows={3} value={form.cancellation} onChange={(cancellation) => patch({ cancellation })} />
    </Section>
  )
}
