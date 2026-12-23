export default {
  test: { include: ["tests/*.test.{mjs,ts,tsx}"], alias: { "@": import.meta.dirname } },
};
