
import { MapPin } from "lucide-react";

function LocationInput({ label, name, value, onChange, placeholder }) {
  return (
    <div>
      <label
        htmlFor={name}
        className="flex items-center gap-2 text-sm font-medium"
      >
        <MapPin size={16} className="text-app-accent" />
        {label}
      </label>

      <input
        id={name}
        name={name}
        type="text"
        value={value}
        onChange={(event) => onChange(name, event.target.value)}
        placeholder={placeholder}
        autoComplete="off"
        required
        className="mt-2 w-full rounded-xl border border-app-border bg-app-input-bg px-4 py-3 text-sm text-app-text outline-none transition focus:border-app-accent"
      />
    </div>
  );
}

export default LocationInput;
