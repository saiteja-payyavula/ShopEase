export const SAVED_ADDRESSES_STORAGE_KEY = "shopease-saved-addresses";

export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
}

export function isValidIndianPhone(value: string): boolean {
  const digits = value.replace(/\D/g, "");
  const nationalNumber =
    digits.length === 12 && digits.startsWith("91")
      ? digits.slice(2)
      : digits;
  return /^[6-9]\d{9}$/.test(nationalNumber);
}
