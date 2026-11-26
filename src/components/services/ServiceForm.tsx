import { useEffect, useState } from "react"
import type { FormEvent, InvalidEvent, ReactNode } from "react"
import { CheckCircle } from "@phosphor-icons/react"
import {
  submissionErrorMessage,
  submitServiceSubmission,
} from "@/lib/submitServiceSubmission"
import type { ServiceSubmissionKey } from "@/lib/submitServiceSubmission"
import { useT } from "@/i18n"

export const FORM_ID = "yeu-cau"

const inputClass =
  "min-h-14 w-full rounded-control border border-field-line bg-paper px-4 text-base text-ink outline-none transition-colors placeholder:text-subtle hover:border-forest focus:border-forest focus:ring-2 focus:ring-forest/30"
const softInputClass = inputClass
  .replace("bg-paper", "bg-air")
  .replace("rounded-control", "rounded-field")
const textareaClass = `${inputClass} min-h-[104px] resize-y py-3`

function Field({
  id,
  label,
  required,
  children,
  controlGap = "gap-1.5",
}: {
  id: string
  label: string
  required?: boolean
  children: ReactNode
  controlGap?: string
}) {
  return (
      <div className={`grid ${controlGap}`}>
      <label htmlFor={id} className="text-[15px] font-semibold leading-[22px] text-ink">
        {label}
        {required ? <span aria-hidden="true"> *</span> : null}
      </label>
      {children}
    </div>
  )
}

function OptionGroup({
  legend,
  name,
  items,
}: {
  legend: string
  name: string
  items: Array<string | { value: string; label: string }>
}) {
  return (
    <fieldset className="m-0 mb-1 border-0 p-0">
      <legend className="mb-1.5 p-0 text-[15px] font-semibold leading-[22px] text-ink">
        {legend}
        <span aria-hidden="true"> *</span>
      </legend>
      <div className={`grid gap-4 ${items.length === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
        {items.map((item) => {
          const value = typeof item === "string" ? item : item.value
          const label = typeof item === "string" ? item : item.label
          return (
            <label
              key={value}
              className="flex min-h-14 cursor-pointer items-center justify-center rounded-option border border-field-line bg-paper px-4 text-base font-semibold text-ink transition-colors hover:border-forest has-[:checked]:border-forest has-[:checked]:bg-forest has-[:checked]:text-paper has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink"
            >
              <input required name={name} value={value} type="radio" className="sr-only" />
              {label}
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}

function ContactFields({ prefix }: { prefix: string }) {
  const t = useT()
  return (
    <div className="grid gap-x-4 gap-y-6 border-t border-line pt-6 md:grid-cols-2 md:gap-y-10 lg:mb-3">
      <Field id={`${prefix}-name`} label={t("form.fullName")} required>
        <input id={`${prefix}-name`} name="full_name" required autoComplete="name" className={inputClass} placeholder={t("form.fullNamePlaceholder")} />
      </Field>
      <Field id={`${prefix}-phone`} label={t("form.phone")} required>
        <input id={`${prefix}-phone`} name="phone" required type="tel" autoComplete="tel" className={inputClass} placeholder="09xx xxx xxx" />
      </Field>
      <Field id={`${prefix}-email`} label="Email" controlGap="gap-3.5">
        <input id={`${prefix}-email`} name="email" type="email" autoComplete="email" className={softInputClass} placeholder="email@cuaban.com" />
      </Field>
      <Field id={`${prefix}-contact-time`} label={t("form.contactTime")} controlGap="gap-3.5">
        <input id={`${prefix}-contact-time`} name="contact_time" className={softInputClass} placeholder={t("form.contactTimePlaceholder")} />
      </Field>
    </div>
  )
}

function ConsentField() {
  const t = useT()
  return (
    <label className="flex items-start gap-3 text-[15px] leading-6 text-body">
      <input
        required
        name="privacy_consent"
        value="true"
        type="checkbox"
        className="h-6 w-6 shrink-0 accent-forest"
      />
      <span className="md:max-w-[720px]">
        {t("form.consent")}
      </span>
    </label>
  )
}

function SubmitRow({ children }: { children: ReactNode }) {
  const t = useT()
  return (
    <div className="mt-auto flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
      <button
        type="submit"
        className="group inline-flex min-h-14 w-full items-center justify-center gap-3 rounded-button bg-forest px-8 text-base font-bold text-paper transition-colors hover:bg-forest-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 sm:w-auto sm:min-w-[300px]"
      >
        {children}
      </button>
      <p className="m-0 text-[14px] leading-[21px] text-subtle">{t("form.privacyNote")}</p>
    </div>
  )
}

function setLocalizedValidationMessage(
  event: InvalidEvent<HTMLFormElement>,
  t: ReturnType<typeof useT>,
) {
  const control = event.target
  if (!(control instanceof HTMLInputElement || control instanceof HTMLSelectElement || control instanceof HTMLTextAreaElement)) return

  const key = control.validity.valueMissing
    ? "form.validation.required"
    : control.validity.typeMismatch
      ? "form.validation.email"
      : control.validity.rangeUnderflow
        ? "form.validation.minimum"
        : "form.validation.invalid"
  const min = control instanceof HTMLInputElement ? control.min || "1" : "1"
  control.setCustomValidity(t(key, { min }))
}

function clearLocalizedValidationMessage(event: FormEvent<HTMLFormElement>) {
  const control = event.target
  if (control instanceof HTMLInputElement || control instanceof HTMLSelectElement || control instanceof HTMLTextAreaElement) {
    control.setCustomValidity("")
  }
}

function CarForm() {
  const t = useT()
  return (
    <>
      <OptionGroup
        legend={t("form.vehicleType")}
        name="vehicle"
        items={[
          { value: "Xe 4-7 chỗ", label: t("form.vehicleSeats4to7") },
          { value: "Xe 16-29 chỗ", label: t("form.vehicleSeats16to29") },
          { value: "Xe 35-45 chỗ", label: t("form.vehicleSeats35to45") },
        ]}
      />
      <div className="grid gap-x-4 gap-y-7 md:grid-cols-2">
        <Field id="car-from" label={t("form.pickupPoint")} required><input id="car-from" name="from" required className={inputClass} placeholder={t("form.pickupAirport")} /></Field>
        <Field id="car-to" label={t("form.destination")} required><input id="car-to" name="to" required className={inputClass} placeholder={t("form.destinationMangDen")} /></Field>
        <Field id="car-date" label={t("form.departureDate")} required><input id="car-date" name="date" required type="date" className={inputClass} /></Field>
        <Field id="car-guests" label={t("form.guestCount")} required><input id="car-guests" name="guests" required min="1" type="number" className={inputClass} placeholder="4" /></Field>
      </div>
      <Field id="car-note" label={t("form.itineraryNotes")}><textarea id="car-note" name="note" className={textareaClass} placeholder={t("form.itineraryNotesPlaceholder")} /></Field>
      <ContactFields prefix="car" />
      <ConsentField />
      <SubmitRow>{t("services.submit")}</SubmitRow>
    </>
  )
}

function VisaForm() {
  const t = useT()
  return (
    <>
      <div className="grid gap-x-4 gap-y-7 md:grid-cols-2">
        <Field id="visa-country" label={t("form.country")} required><input id="visa-country" name="country" required className={inputClass} placeholder={t("form.countryPlaceholder")} /></Field>
        <Field id="visa-date" label={t("form.expectedTravelDate")}><input id="visa-date" name="date" type="date" className={inputClass} /></Field>
        <Field id="visa-purpose" label={t("form.tripPurpose")} required><select id="visa-purpose" name="purpose" required className={inputClass} defaultValue=""><option value="" disabled>{t("form.choosePurpose")}</option><option value="Du lịch">{t("form.purposeLeisure")}</option><option value="Công tác">{t("form.purposeBusiness")}</option><option value="Thăm thân">{t("form.purposeVisit")}</option><option value="Du học">{t("form.purposeStudy")}</option></select></Field>
        <Field id="visa-people" label={t("form.applicantCount")} required><input id="visa-people" name="people" required min="1" type="number" className={inputClass} placeholder="2" /></Field>
      </div>
      <Field id="visa-note" label={t("form.currentVisaStatus")}><textarea id="visa-note" name="note" className={textareaClass} placeholder={t("form.visaStatusPlaceholder")} /></Field>
      <ContactFields prefix="visa" />
      <div className="rounded-field bg-sky p-4 text-base leading-6 text-ink">
        {t("form.visaFeesNote")}
      </div>
      <ConsentField />
      <SubmitRow>{t("services.submit")}</SubmitRow>
    </>
  )
}

function FlightForm() {
  const t = useT()
  return (
    <>
      <OptionGroup legend={t("form.tripType")} name="trip" items={[{ value: "Một chiều", label: t("form.oneWay") }, { value: "Khứ hồi", label: t("form.roundTrip") }]} />
      <div className="grid gap-x-4 gap-y-7 md:grid-cols-2">
        <Field id="flight-from" label={t("form.from")} required><input id="flight-from" name="from" required className={inputClass} placeholder={t("form.fromHcmc")} /></Field>
        <Field id="flight-to" label={t("form.to")} required><input id="flight-to" name="to" required className={inputClass} placeholder="Pleiku" /></Field>
        <Field id="flight-date" label={t("form.departureDate")} required><input id="flight-date" name="date" required type="date" className={inputClass} /></Field>
        <Field id="flight-return" label={t("form.returnDate")}><input id="flight-return" name="return_date" type="date" className={inputClass} /></Field>
        <Field id="flight-passengers" label={t("form.passengerCount")} required><input id="flight-passengers" name="passengers" required min="1" type="number" className={inputClass} placeholder="3" /></Field>
        <Field id="flight-class" label={t("form.seatClass")} required><select id="flight-class" name="flight_class" required className={inputClass} defaultValue=""><option value="" disabled>{t("form.chooseSeatClass")}</option><option value="Phổ thông">{t("form.economy")}</option><option value="Phổ thông đặc biệt">{t("form.premiumEconomy")}</option><option value="Thương gia">{t("form.business")}</option></select></Field>
      </div>
      <ContactFields prefix="flight" />
      <ConsentField />
      <SubmitRow>{t("services.submit")}</SubmitRow>
    </>
  )
}

/** General enquiry, reached from tour pages (`?service=general&tour=<slug>`). */
function GeneralForm({ tourSlug, tourTitle }: { tourSlug: string; tourTitle: string }) {
  const t = useT()
  const prefill = tourTitle ? t("form.tourEnquiryPrefix", { tourTitle }) : ""
  return (
    <>
      {tourSlug ? <input type="hidden" name="tour" value={tourSlug} /> : null}
      <Field id="general-note" label={t("form.enquiryContent")} required>
        <textarea
          key={prefill}
          id="general-note"
          name="note"
          required
          defaultValue={prefill}
          className={textareaClass}
          placeholder={t("form.enquiryPlaceholder")}
        />
      </Field>
      <ContactFields prefix="general" />
      <ConsentField />
      <SubmitRow>{t("services.submit")}</SubmitRow>
    </>
  )
}

export type FormService = ServiceSubmissionKey

export default function ServiceForm({
  serviceKey,
  tourSlug = "",
  tourTitle = "",
}: {
  serviceKey: FormService
  tourSlug?: string
  tourTitle?: string
}) {
  const t = useT()
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  useEffect(() => {
    setSubmitted(false)
    setSubmitting(false)
    setSubmitError(null)
  }, [serviceKey])

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submitting) return

    const formData = new FormData(event.currentTarget)
    const values: Record<string, string> = {}
    for (const [key, value] of formData.entries()) {
      if (typeof value === "string") values[key] = value.trim()
    }

    // A hidden honeypot catches the cheapest automated submissions without
    // making the public form depend on a third-party captcha.
    if (values.website) return

    const contactFields = new Set([
      "full_name",
      "phone",
      "email",
      "contact_time",
      "privacy_consent",
      "website",
    ])
    const details = Object.fromEntries(
      Object.entries(values).filter(([key]) => !contactFields.has(key)),
    )

    setSubmitting(true)
    setSubmitError(null)
    try {
      await submitServiceSubmission({
        serviceKey,
        contactName: values.full_name ?? "",
        phone: values.phone ?? "",
        email: values.email,
        preferredContactTime: values.contact_time,
        details,
        privacyConsent: values.privacy_consent === "true",
      })
      setSubmitted(true)
    } catch (error) {
      setSubmitError(submissionErrorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <div role="status" className="flex min-h-[320px] flex-1 flex-col items-start justify-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-forest text-paper">
          <CheckCircle weight="fill" className="h-7 w-7" aria-hidden="true" />
        </div>
        <h3 className="m-0 mt-6 text-3xl font-semibold tracking-[-0.02em] text-forest">{t("form.successTitle")}</h3>
        <p className="m-0 mt-4 max-w-md text-[17px] leading-7 text-body">
          {t("form.successDescription")}
        </p>
        <button
          type="button"
          onClick={() => setSubmitted(false)}
          className="mt-7 min-h-12 rounded-button bg-leaf px-6 text-[15px] font-semibold text-ink transition-colors hover:bg-line focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4"
        >
          {t("form.newRequest")}
        </button>
      </div>
    )
  }

  return (
    <form
      onSubmit={handleSubmit}
      onInvalidCapture={(event) => setLocalizedValidationMessage(event, t)}
      onInputCapture={clearLocalizedValidationMessage}
      aria-busy={submitting}
      className="flex min-h-[500px] flex-col gap-7 lg:h-full"
    >
      <div aria-hidden="true" className="absolute left-[-10000px] h-px w-px overflow-hidden">
        <label htmlFor="website">Website</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      {submitError ? (
        <p role="alert" className="m-0 rounded-field bg-blush px-4 py-3 text-base leading-6 text-clay">
          {submitError}
        </p>
      ) : null}
      {serviceKey === "visa" ? (
        <VisaForm />
      ) : serviceKey === "flight" ? (
        <FlightForm />
      ) : serviceKey === "general" ? (
        <GeneralForm tourSlug={tourSlug} tourTitle={tourTitle} />
      ) : (
        <CarForm />
      )}
    </form>
  )
}
