/** Advisers customers can phone, in the order they are shown. */
export type Contact = { name: string; phone: string; tel: string }

export const contacts: [Contact, ...Contact[]] = [
  { name: "Hoàng Anh", phone: "0976 144 977", tel: "tel:0976144977" },
  { name: "Phương Nga", phone: "0913 157 462", tel: "tel:0913157462" },
]

/** Used where there is only room for a single call button. */
export const primaryContact = contacts[0]

/** Every Zalo button opens a chat with the primary contact. */
export const zaloUrl = "https://zalo.me/0976144977"
