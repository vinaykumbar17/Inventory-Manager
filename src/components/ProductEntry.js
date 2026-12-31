import { useState, useRef, useId } from "react";

export default function ProductEntry({
  products,
  disabled,
  onAdd,
  onPending,
  inputRef,
}) {
  const local = useRef(null);
  const search = inputRef || local;
  const qty = useRef(null);
  const list = useId();
  const [text, setText] = useState("");
  const [selected, setSelected] = useState(null);
  const [amount, setAmount] = useState("1");
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [error, setError] = useState("");
  const term = text.trim().toLowerCase();
  const codes = term
    ? products.filter((p) => String(p.barcode ?? "").toLowerCase() === term)
    : [];
  const matches = codes.length
    ? codes
    : products
        .filter((p) => p.name.toLowerCase().includes(term))
        .sort(
          (a, b) =>
            Number(b.name.toLowerCase() === term) -
            Number(a.name.toLowerCase() === term),
        );
  function choose(p) {
    if (!p) return;
    setText(p.name);
    setSelected(p);
    setOpen(false);
    setError("");
    onPending(true);
    qty.current.focus();
    qty.current.select();
  }
  function keys(e) {
    if (e.nativeEvent.isComposing) return;
    if (e.key === "Escape") {
      setOpen(false);
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      if (codes.length > 1) {
        setError(
          "Multiple products use this barcode. Check the product records.",
        );
        return;
      }
      if (!term && !open) return;
      if (matches[index]) choose(matches[index]);
      else setError("No matching product.");
    }
    if (["ArrowDown", "ArrowUp"].includes(e.key)) {
      e.preventDefault();
      setOpen(true);
      const next = Math.max(
        0,
        Math.min(matches.length - 1, index + (e.key === "ArrowDown" ? 1 : -1)),
      );
      setIndex(next);
      document
        .getElementById(list + "-" + next)
        ?.scrollIntoView?.({ block: "nearest" });
    }
  }
  function submit(e) {
    e.preventDefault();
    const product = products.find((p) => p.id === selected?.id);
    if (!product) {
      setError("Select a product first.");
      return;
    }
    try {
      onAdd(product, Number(amount));
    } catch (err) {
      setError(err.message);
      qty.current.select();
      return;
    }
    setText("");
    setSelected(null);
    setIndex(0);
    setAmount("1");
    setError("");
    onPending(false);
    search.current.focus();
    setOpen(false);
  }
  return (
    <>
      <form className="bill-add" onSubmit={submit}>
        <div className="product-lookup">
          <label htmlFor={list + "-input"}>Product</label>
          <input
            id={list + "-input"}
            ref={search}
            role="combobox"
            aria-autocomplete="list"
            aria-controls={list}
            aria-expanded={open}
            aria-activedescendant={
              open && matches[index] ? list + "-" + index : undefined
            }
            disabled={disabled}
            autoComplete="off"
            placeholder="Search name or scan barcode"
            value={text}
            onFocus={() => setOpen(true)}
            onClick={() => setOpen(true)}
            onBlur={() => setOpen(false)}
            onKeyDown={keys}
            onChange={(e) => {
              setText(e.target.value);
              setSelected(null);
              onPending(!!e.target.value.trim());
              setIndex(0);
              setOpen(true);
              setError("");
            }}
          />
          {open && (
            <div role="listbox" id={list} aria-label="Matching products">
              {matches.map((p, i) => (
                <button
                  type="button"
                  role="option"
                  tabIndex={-1}
                  id={list + "-" + i}
                  key={p.id}
                  aria-selected={i === index}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => choose(p)}
                >
                  {p.name} &middot; Rs. {p.price} &middot; {p.quantity} in stock
                </button>
              ))}
              {!matches.length && <p>No matching products</p>}
            </div>
          )}
        </div>
        <label>
          Quantity to add
          <input
            ref={qty}
            type="number"
            inputMode="numeric"
            required
            min="1"
            step="1"
            disabled={disabled}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </label>
        <button disabled={disabled || !selected}>Add to Bill</button>
      </form>
      {error && <p role="alert">{error}</p>}
      <p>
        Choose a product with Enter, type the quantity and press Enter to add
        it.
      </p>
    </>
  );
}
