import type { TherapyGoal } from '@/lib/demo-data'

// Every therapy goal uses the brand purple fill (7.02:1 against the track)
const goalFillClass = 'bg-progress-fill'

// Keep the target label inside the track near either end
const targetLabelAlign = (target: number) =>
  target >= 85 ? '-translate-x-full' : target <= 15 ? '' : '-translate-x-1/2'

// One therapy goal: label, percentage and progress bar with a target marker.
// Shared by the dashboard and the Therapy Goals page; the area subtitle shows only when asked for.
export function GoalProgress({ goal, showArea = false }: { goal: TherapyGoal; showArea?: boolean }) {
  return (
    <div>
      <div className="flex justify-between items-baseline gap-4 mb-2">
        {showArea && goal.area ? (
          <span>
            <span id={`goal-label-${goal.id}`} className="block text-base text-foreground">{goal.description}</span>
            <span className="block text-muted-foreground">{goal.area}</span>
          </span>
        ) : (
          <span id={`goal-label-${goal.id}`} className="text-base text-foreground">{goal.description}</span>
        )}
        <span className="text-base font-bold text-foreground">{goal.currentLevel}%</span>
      </div>
      <div className="relative pb-7">
        <div
          role="progressbar"
          aria-labelledby={`goal-label-${goal.id}`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={goal.currentLevel}
          aria-valuetext={`${goal.currentLevel}% complete, target ${goal.targetLevel}%`}
          className="w-full h-3 bg-progress-track border border-progress-track-border rounded-full overflow-hidden"
        >
          <div
            className={`${goalFillClass} h-full rounded-full transition-all duration-500`}
            style={{ width: `${goal.currentLevel}%` }}
          ></div>
        </div>
        {/* Target marker: visual only, the target is in the progress bar's accessible value */}
        <div
          aria-hidden="true"
          className="absolute -top-[3px] h-[18px] w-[3px] -translate-x-1/2 rounded-full bg-foreground ring-2 ring-white"
          style={{ left: `${goal.targetLevel}%` }}
        ></div>
        <span
          aria-hidden="true"
          className={`absolute top-4 whitespace-nowrap text-sm text-muted-foreground ${targetLabelAlign(goal.targetLevel)}`}
          style={{ left: `${goal.targetLevel}%` }}
        >
          Target {goal.targetLevel}%
        </span>
      </div>
    </div>
  )
}
