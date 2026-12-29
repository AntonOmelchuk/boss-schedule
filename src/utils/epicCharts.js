// Reserve space for two y-axes and give each CP a readable category slot.
// The viewport still wins when it is wide enough, without stretching the page.
export function epicAllocationWidth(count) {
  return 160 + count * 52;
}
