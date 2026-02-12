export const CATEGORIES = [
  { value: 'tech', label: 'Technology', emoji: '💻', color: 'blue' },
  { value: 'art', label: 'Art & Design', emoji: '🎨', color: 'purple' },
  { value: 'social', label: 'Social Impact', emoji: '🌍', color: 'green' },
  { value: 'health', label: 'Health & Wellness', emoji: '🏥', color: 'red' },
  { value: 'education', label: 'Education', emoji: '📚', color: 'yellow' },
  { value: 'gaming', label: 'Gaming', emoji: '🎮', color: 'pink' },
  { value: 'music', label: 'Music', emoji: '🎵', color: 'indigo' },
  { value: 'film', label: 'Film & Video', emoji: '🎬', color: 'orange' },
  { value: 'food', label: 'Food & Beverage', emoji: '🍔', color: 'amber' },
  { value: 'other', label: 'Other', emoji: '✨', color: 'gray' },
] as const;

export type CategoryValue = typeof CATEGORIES[number]['value'];

export function getCategoryByValue(value: string) {
  return CATEGORIES.find(c => c.value === value) || CATEGORIES[CATEGORIES.length - 1];
}

export function getCategoryColor(value: string): string {
  const category = getCategoryByValue(value);
  const colorMap: Record<string, string> = {
    blue: 'bg-blue-100 text-blue-700 border-blue-200',
    purple: 'bg-purple-100 text-purple-700 border-purple-200',
    green: 'bg-green-100 text-green-700 border-green-200',
    red: 'bg-red-100 text-red-700 border-red-200',
    yellow: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    pink: 'bg-pink-100 text-pink-700 border-pink-200',
    indigo: 'bg-indigo-100 text-indigo-700 border-indigo-200',
    orange: 'bg-orange-100 text-orange-700 border-orange-200',
    amber: 'bg-amber-100 text-amber-700 border-amber-200',
    gray: 'bg-gray-100 text-gray-700 border-gray-200',
  };
  return colorMap[category.color] || colorMap.gray;
}