import RadioCard from "@/routes/demo/components/RadioCard";
import { StudentFormOptions } from "@/routes/demo/constants";
import { type StudentShift } from "@/shared/constants";
import LocalizedComponent from "@/shared/language/LocalizedComponent";

/** What the group needs: the chosen schedule, or undefined until there is one, and whom to tell when the visitor chooses another one. */
interface StudentShiftFieldProps {
  chosenShift?: StudentShift;
  onChoose: (shift: StudentShift) => void;
}

/** The group of radios to choose the schedule of a student. */
export default class StudentShiftField extends LocalizedComponent<StudentShiftFieldProps> {
  /** Render a radio for each schedule. */
  render() {
    const { chosenShift, onChoose } = this.props;
    const { studentShiftLabel, studentShifts } = this.copy;
    return (
      <fieldset>
        <legend className="text-base font-semibold">{studentShiftLabel}</legend>
        <div className="mt-1.5 flex flex-wrap gap-2.5">
          {StudentFormOptions.SHIFTS.map((shift) => (
            <RadioCard
              key={shift}
              name="student.shift"
              value={shift}
              checked={shift === chosenShift}
              onChange={() => onChoose(shift)}
            >
              {studentShifts[shift]}
            </RadioCard>
          ))}
        </div>
      </fieldset>
    );
  }
}
