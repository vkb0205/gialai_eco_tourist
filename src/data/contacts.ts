/** Advisers customers can phone or message on Zalo, in the order they are shown. */
export type Contact = { name: string; phone: string; tel: string; zalo: string }

export const contacts: [Contact, ...Contact[]] = [
  { name: "Hoàng Anh", phone: "0976 144 977", tel: "tel:0976144977", zalo: "https://zalo.me/0976144977" },
  { name: "Phương Nga", phone: "0913 157 462", tel: "tel:0913157462", zalo: "https://zalo.me/0913157462" },
]

/** Used where there is only room for a single call button. */
export const primaryContact = contacts[0]

/** Every Zalo button opens a chat with the primary contact; the footer lists each adviser's own. */
export const zaloUrl = primaryContact.zalo

/** Mail goes to the company address, with a copy to the adviser's. */
export const email = { to: "info@gialaiecotourist.com", cc: "hoanganhpktour@gmail.com" }
export const emailUrl = `mailto:${email.to}?cc=${email.cc}`

/** International tour operator license, shown under the company name. */
export const licenseNumber = "64-004/2015/TCDL-GPLHQT"
