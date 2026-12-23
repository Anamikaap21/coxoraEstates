export const formatArea = (area, unit = "sq.ft") => {
  const num = Number(area || 0);
  if (!num) return "—";
  return `${num.toLocaleString("en-IN")} ${unit}`;
};
