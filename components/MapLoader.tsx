"use client";

import dynamic from "next/dynamic";

const MapView = dynamic(() => import("./MapView"), {
  ssr: false,
  loading: () => (
    <div className="h-96 w-full animate-pulse rounded-xl bg-neutral-900" />
  ),
});

export default MapView;
