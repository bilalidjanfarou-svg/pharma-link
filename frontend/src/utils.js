// Lien WhatsApp avec message prérempli. Renvoie null si le numéro n'est pas un mobile togolais
// (mobiles : 70 à 79 et 90 à 99 ; les numéros fixes commencent par 2 et n'ont pas WhatsApp).
export function whatsappLink(phone, message) {
  const digits = (phone || "").replace(/\D/g, "");
  const local = digits.startsWith("228") ? digits.slice(3) : digits;
  if (!/^[79]\d{7}$/.test(local)) return null;
  return `https://wa.me/228${local}?text=${encodeURIComponent(message)}`;
}