
import { CalendarDays, Clock3 } from "lucide-react";

const fieldClass =
  "mt-2 w-full min-w-0 rounded-xl border border-app-border bg-app-input-bg px-3 py-3 text-sm text-app-text outline-none transition focus:border-app-accent";

function DepartureFields({ form, updateField }) {
  return (
    <div className="grid grid-cols-2 gap-4">
      <div>
        <label
          htmlFor="departureDate"
          className="flex items-center gap-2 text-sm font-medium"
        >
          <CalendarDays size={16} className="text-app-text-muted" />
          Departure date
        </label>

        <input
          id="departureDate"
          type="date"
          value={form.departureDate}
          onChange={(event) =>
            updateField("departureDate", event.target.value)
          }
          required
          className={fieldClass}
        />
      </div>

      <div>
        <label
          htmlFor="departureTime"
          className="flex items-center gap-2 text-sm font-medium"
        >
          <Clock3 size={16} className="text-app-text-muted" />
          Departure time
        </label>

        <input
          id="departureTime"
          type="time"
          value={form.departureTime}
          onChange={(event) =>
            updateField("departureTime", event.target.value)
          }
          required
          className={fieldClass}
        />
      </div>
    </div>
  );
}

export default DepartureFields;
