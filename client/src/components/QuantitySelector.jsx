import { useEffect, useRef, useState } from "react";
import { Minus, Plus } from "lucide-react";

const QuantitySelector = ({
  value,
  min = 1,
  max = 20,
  onChange,
  debounceMs = 0,
}) => {
  const [displayValue, setDisplayValue] = useState(value);
  const onChangeRef = useRef(onChange);
  const committedValueRef = useRef(value);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    setDisplayValue(value);
    committedValueRef.current = value;
  }, [value]);

  useEffect(() => {
    if (displayValue === committedValueRef.current) {
      return undefined;
    }

    if (!debounceMs) {
      onChangeRef.current(displayValue);
      committedValueRef.current = displayValue;
      return undefined;
    }

    const timeout = window.setTimeout(() => {
      onChangeRef.current(displayValue);
      committedValueRef.current = displayValue;
    }, debounceMs);

    return () => window.clearTimeout(timeout);
  }, [debounceMs, displayValue]);

  const updateValue = (nextValue) => {
    setDisplayValue(Math.min(max, Math.max(min, nextValue)));
  };

  return (
    <div
      className="inline-flex items-center rounded-2xl border border-black/10 p-1 dark:border-white/10"
    >
      <button
        className="rounded-xl p-2 transition hover:bg-zinc-900/5 dark:hover:bg-white/5"
        onClick={() => updateValue(displayValue - 1)}
        type="button"
      >
        <Minus className="h-4 w-4" />
      </button>
      <span className="min-w-10 text-center text-sm font-semibold">{displayValue}</span>
      <button
        className="rounded-xl p-2 transition hover:bg-zinc-900/5 dark:hover:bg-white/5"
        onClick={() => updateValue(displayValue + 1)}
        type="button"
      >
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
};

export default QuantitySelector;
