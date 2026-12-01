import { useRef, useState } from "react";
import {
  ChevronDown,
  Download,
  FileJson,
  FolderLock,
  Trash2,
  Upload,
} from "lucide-react";
import { usePlanner } from "../lib/store";
import {
  csvEncode,
  validState,
  mergeBackup,
  localDate,
  type State,
} from "../lib/core";
function download(data: string, type: string, name: string) {
  const url = URL.createObjectURL(new Blob([data], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
export default function DataTools() {
  const { s, set, toast, clear, gated } = usePlanner(),
    [open, so] = useState(false),
    [incoming, si] = useState<State | null>(null),
    [confirm, sc] = useState(false),
    [error, se] = useState(""),
    file = useRef<HTMLInputElement>(null);
  const csv = () => {
    const safe = (s: string) => (/^\s*[=+@\-\t\r]/.test(s) ? "'" + s : s);
    const body = s.entries.map((e) => [
      e.date,
      e.slot,
      safe(e.name),
      e.qty,
      Number((e.kcal * e.qty).toFixed(2)),
      e.protein === null ? "" : Number((e.protein * e.qty).toFixed(2)),
      s.weights[e.date] ?? "",
    ]);
    Object.entries(s.weights).forEach(([date, weight]) => {
      if (!s.entries.some((e) => e.date === date))
        body.push([date, "", "", "", "", "", weight]);
    });
    download(
      csvEncode([
        ["date", "slot", "food", "quantity", "kcal", "protein", "weight"],
        ...body,
      ]),
      "text/csv;charset=utf-8",
      "planner-" + localDate() + ".csv",
    );
    toast("CSV exported.");
  };
  return (
    <div className="data-tools">
      <button
        className="text-btn"
        onClick={() => so(!open)}
        aria-expanded={open}
      >
        <FolderLock size={16} />
        Data & backups <ChevronDown size={13} />
      </button>
      {open && (
        <section className="card data-panel">
          <h2>Your device, your data.</h2>
          <p>
            Back up before changing browsers or clearing site storage. Backups
            contain your personal records; keep them somewhere private.
          </p>
          <div className="tool-buttons">
            <button
              className="btn secondary"
              onClick={() => {
                download(
                  JSON.stringify(s, null, 2),
                  "application/json",
                  "planner-backup-" + localDate() + ".json",
                );
                toast("JSON backup exported.");
              }}
            >
              <FileJson size={15} />
              Export JSON
            </button>
            <button className="btn secondary" onClick={csv}>
              <Download size={15} />
              Export CSV
            </button>
            <button
              className="btn secondary"
              onClick={() => file.current?.click()}
            >
              <Upload size={15} />
              Import backup
            </button>
            <button className="btn danger" onClick={() => sc(true)}>
              <Trash2 size={15} />
              Clear my data
            </button>
          </div>
          <input
            ref={file}
            aria-label="Import JSON backup"
            className="sr-only"
            type="file"
            accept=".json,application/json"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (!f) return;
              si(null);
              se("");
              try {
                if (f.size > 8e6) throw Error("Backup is too large.");
                const data = JSON.parse(await f.text());
                if (!validState(data))
                  throw Error(
                    "This is not a valid planner backup. Your data has not changed.",
                  );
                si(data);
              } catch (err) {
                se(
                  err instanceof SyntaxError
                    ? "This file is not valid JSON."
                    : (err as Error).message,
                );
              }
            }}
          />
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          {incoming && (
            <div className="soft-note">
              <b>Preview your backup</b>
              <p>
                {gated
                  ? "Your backup includes diary records and planner settings."
                  : `${incoming.entries.length} diary items, ${Object.keys(incoming.weights).length} weigh-ins and ${incoming.custom.length} personal foods.`}{" "}
                Matching IDs are updated, not duplicated. Imported settings
                replace current settings. Safety checks stay on.
              </p>
              <button
                className="btn primary"
                onClick={() => {
                  set((a) => mergeBackup(a, incoming));
                  si(null);
                  toast("Backup merged into this device.");
                }}
              >
                Merge backup
              </button>
              <button className="text-btn" onClick={() => si(null)}>
                Cancel
              </button>
            </div>
          )}
          {confirm && (
            <div className="confirm-box">
              <b>Clear all planner data on this device?</b>
              <p>
                This cannot be undone. Export a backup first if you want to keep
                your diary.
              </p>
              <button
                className="btn danger"
                onClick={() => {
                  clear();
                  sc(false);
                  si(null);
                  so(false);
                }}
              >
                Yes, clear my data
              </button>
              <button className="text-btn" onClick={() => sc(false)}>
                Keep my data
              </button>
            </div>
          )}
          {document.querySelector('meta[name="planner-downloads"]') && (
            <div className="download-release">
              <span className="release-credit">
                Planner files · online downloads
              </span>
              <a href="./downloads/planner-static.zip" download>
                Static app
              </a>
              <a href="./downloads/planner-source.zip" download>
                Full project
              </a>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
