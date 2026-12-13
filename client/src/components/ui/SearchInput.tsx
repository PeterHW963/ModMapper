import { Search } from "lucide-react";

type SearchInputProps = {
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
};

export function SearchInput({
  value,
  placeholder,
  onChange,
}: SearchInputProps) {
  return (
    <label className="mb-5 flex items-center gap-2 border-b border-accent bg-white px-2">
      <Search className="size-4 shrink-0" />
      <input
        type="search"
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="min-w-0 flex-1 py-2 outline-hidden"
      />
    </label>
  );
}
