import { UtensilsCrossed } from "lucide-react";
import { usePlanner } from "../lib/store";
import { cravingFoods } from "../lib/content";
import { fmt, round10 } from "../lib/core";
export default function MobileFlexBudget() {
  const { s, n } = usePlanner();
  const size = s.flexSize ?? round10(n.flex);
  const kcal = cravingFoods.reduce(
    (a, f) => a + (s.picks[f.id] || 0) * f.kcal,
    0,
  );
  return (
    <div className="mobile-flex-budget" aria-live="polite">
      <div>
        <UtensilsCrossed size={15} />
        <strong>Your flex meal</strong>
        <span>
          {fmt(kcal)} / {fmt(size)} kcal
        </span>
      </div>
      <div
        className={
          "bar flex-bar " +
          (kcal > size ? "over" : kcal > size * 0.8 ? "near" : "")
        }
      >
        <i style={{ width: Math.min(100, (kcal / (size || 1)) * 100) + "%" }} />
      </div>
    </div>
  );
}
