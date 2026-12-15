import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Search, X } from "lucide-react";
import { canonicalSkill, searchSkills } from "../../../../shared/skills.js";

export const SkillPicker = ({
  label = "Skills",
  value = [],
  onChange,
  error,
  hint,
  required = false,
  maxSkills = 30,
  placeholder = "Start typing, e.g. React",
  id,
}) => {
  const generatedId = useId();
  const inputId = id || generatedId;
  const listId = `${inputId}-listbox`;
  const containerRef = useRef(null);
  const inputRef = useRef(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const selected = value || [];
  const suggestions = useMemo(() => searchSkills(query, 8), [query]);
  const atLimit = selected.length >= maxSkills;
  const activeSuggestion = activeIndex >= 0 ? suggestions[activeIndex] : undefined;

  useEffect(() => {
    setActiveIndex(query.trim() ? 0 : -1);
  }, [query]);

  useEffect(() => {
    if (!open) {
      return undefined;
    }

    const handlePointerDown = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);

    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [open]);

  const addSkill = (skill) => {
    if (!skill || selected.includes(skill) || atLimit) {
      return;
    }

    onChange([...selected, skill]);
    setQuery("");
    setActiveIndex(-1);
    setOpen(true);
    inputRef.current?.focus();
  };

  const removeSkill = (skill) => {
    onChange(selected.filter((item) => item !== skill));
    inputRef.current?.focus();
  };

  const handleKeyDown = (event) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((current) =>
        suggestions.length === 0 ? -1 : current < 0 ? 0 : (current + 1) % suggestions.length,
      );
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((current) =>
        suggestions.length === 0
          ? -1
          : current < 0
            ? suggestions.length - 1
            : (current - 1 + suggestions.length) % suggestions.length,
      );
      return;
    }

    if (event.key === "Enter") {
      if (open && activeSuggestion) {
        event.preventDefault();
        addSkill(activeSuggestion.name);
      }
      return;
    }

    if (event.key === "Escape") {
      setOpen(false);
      return;
    }

    if (event.key === "Backspace" && !query && selected.length > 0) {
      onChange(selected.slice(0, -1));
    }
  };

  return (
    <div ref={containerRef} className="relative">
      {label ? (
        <label htmlFor={inputId} className="label">
          {label}
          {required ? <span className="ml-0.5 text-rose-500">*</span> : null}
        </label>
      ) : null}
      <div
        onClick={() => {
          inputRef.current?.focus();
          setOpen(true);
        }}
        className={`flex min-h-[2.75rem] cursor-text flex-wrap items-center gap-1.5 rounded-lg border bg-white px-2 py-1.5 shadow-sm transition focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-100 ${
          error ? "border-red-400 focus-within:border-red-500 focus-within:ring-red-100" : "border-slate-300"
        }`}
      >
        {selected.map((skill) => {
          const known = Boolean(canonicalSkill(skill));

          return (
            <span
              key={skill}
              title={known ? skill : "Legacy skill. Remove it and choose a standardized skill."}
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium ${
                known ? "bg-brand-50 text-brand-700" : "bg-amber-50 text-amber-700"
              }`}
            >
              {skill}
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  removeSkill(skill);
                }}
                className={`rounded p-0.5 transition ${
                  known ? "hover:bg-brand-100" : "hover:bg-amber-100"
                }`}
                aria-label={`Remove ${skill}`}
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          );
        })}
        <div className="flex min-w-[8rem] flex-1 items-center gap-1.5 px-1">
          <Search className="h-4 w-4 shrink-0 text-slate-400" />
          <input
            ref={inputRef}
            id={inputId}
            type="text"
            role="combobox"
            aria-expanded={open}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={
              open && activeSuggestion ? `${inputId}-option-${activeIndex}` : undefined
            }
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined}
            autoComplete="off"
            required={required && selected.length === 0}
            disabled={atLimit}
            value={query}
            placeholder={selected.length === 0 ? placeholder : atLimit ? "Limit reached" : "Add another skill"}
            onChange={(event) => {
              setQuery(event.target.value);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            onKeyDown={handleKeyDown}
            className="w-full border-0 bg-transparent p-0 py-1 text-sm text-slate-900 shadow-none placeholder:text-slate-400 focus:outline-none focus:ring-0 disabled:cursor-not-allowed"
          />
          <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
        </div>
      </div>

      {open ? (
        <div
          id={listId}
          role="listbox"
          aria-label="Skill suggestions"
          className="absolute z-30 mt-1 max-h-72 w-full overflow-auto rounded-xl border border-slate-200 bg-white p-1 shadow-xl"
        >
          <p className="px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
            {query.trim() ? "Matching skills" : "Popular skills"}
          </p>
          {suggestions.length === 0 ? (
            <p className="px-3 py-3 text-sm text-slate-500">
              No standardized skill matches “{query.trim()}”. Try a broader term.
            </p>
          ) : (
            suggestions.map((skill, index) => {
              const isSelected = selected.includes(skill.name);

              return (
                <button
                  key={skill.name}
                  id={`${inputId}-option-${index}`}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onMouseDown={(event) => event.preventDefault()}
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => addSkill(skill.name)}
                  disabled={isSelected || atLimit}
                  className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-sm transition ${
                    index === activeIndex
                      ? "bg-brand-50 text-brand-800"
                      : "text-slate-700 hover:bg-slate-50"
                  } ${isSelected ? "cursor-default opacity-60" : "disabled:cursor-not-allowed"}`}
                >
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{skill.name}</span>
                    <span className="block truncate text-xs text-slate-400">{skill.category}</span>
                  </span>
                  {isSelected ? <Check className="h-4 w-4 shrink-0 text-emerald-500" /> : null}
                </button>
              );
            })
          )}
          <p className="border-t border-slate-100 px-3 py-2 text-xs text-slate-400">
            {selected.length} of {maxSkills} skills selected
          </p>
        </div>
      ) : null}

      {error ? (
        <p id={`${inputId}-error`} className="error-text" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p id={`${inputId}-hint`} className="help-text">
          {hint}
        </p>
      ) : null}
    </div>
  );
};
