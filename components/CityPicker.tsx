"use client";

import { useRouter } from "next/navigation";

type Props = {
  cities: { slug: string; name: string }[];
  current: string;
};

export default function CityPicker({ cities, current }: Props) {
  const router = useRouter();

  return (
    <select
      value={current}
      onChange={(e) => router.push(`/?city=${e.target.value}`)}
      className="rounded-lg border border-neutral-700 bg-neutral-900 px-3 py-2 text-sm"
    >
      {cities.map((c) => (
        <option key={c.slug} value={c.slug}>
          {c.name}
        </option>
      ))}
    </select>
  );
}
