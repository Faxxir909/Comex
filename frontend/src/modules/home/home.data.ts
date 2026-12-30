import { lines } from "@/modules/public/public.data";
export const pillars = lines.map((line) => ({
  number: line.number,
  title: `Academy ${line.name}`,
  description: line.description,
}));
