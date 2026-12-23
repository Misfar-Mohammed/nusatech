export function formatIDR(amount: number): string {
  return "Rp " + new Intl.NumberFormat("id-ID").format(amount);
}

export const CATEGORY_LABELS: Record<string, string> = {
  phones: "Phones",
  audio: "Audio",
  wearables: "Wearables",
  power: "Power & Charging",
  accessories: "Accessories",
};
