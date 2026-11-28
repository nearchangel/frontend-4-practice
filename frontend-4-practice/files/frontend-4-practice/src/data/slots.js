// slots — массив [{ time, available }] или null, пока слоты не загружены
export function hasFreeSlots(slots) {
  return slots !== null && slots.some((slot) => slot.available);
}
