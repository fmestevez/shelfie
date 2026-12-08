"use client";

import dynamic from "next/dynamic";

// WebGL + localStorage-backed state: render on the client only.
const App = dynamic(() => import("./App"), {
  ssr: false,
  loading: () => (
    <div role="status" className="grid flex-1 place-items-center bg-background text-sm text-muted-foreground">
      Building shelves…
    </div>
  ),
});

export default function ClientApp() {
  return <App />;
}
