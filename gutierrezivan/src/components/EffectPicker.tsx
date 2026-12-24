import { useEffect, useState } from "react";
import { EFFECTS, setEffect, type Effect } from "../sky";

// only for trying effects out
// open the site with ?hover to see it
export default function EffectPicker() {
  const [shown, setShown] = useState(false);
  const [current, setCurrent] = useState<Effect>("glimpse");

  useEffect(() => setShown(new URLSearchParams(location.search).has("hover")), []);
  if (!shown) return null;

  return (
    <div className="picker" role="group" aria-label="Hover effect">
      {EFFECTS.map((name) => (
        <button
          key={name}
          aria-pressed={name === current}
          onClick={() => {
            setEffect(name);
            setCurrent(name);
          }}
        >
          {name}
        </button>
      ))}
    </div>
  );
}
