"use client";

import { useState } from "react";
import { CubeLoader } from "./CubeLoader";

export function LoaderGate({ children }: { children: React.ReactNode }) {
  const [done, setDone] = useState(false);
  return (
    <>
      {!done && <CubeLoader onDone={() => setDone(true)} />}
      <div
        style={{
          opacity: done ? 1 : 0,
          transition: "opacity 700ms ease-out 150ms",
        }}
      >
        {children}
      </div>
    </>
  );
}
