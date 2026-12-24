import { useEffect, useRef } from "react";
import { paintSky, type Realm } from "../sky";

export default function Sky({ realm }: { realm: Realm }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => paintSky(canvas.current!, realm), [realm]);

  return <div className="sky" aria-hidden="true"><canvas ref={canvas} /></div>;
}
