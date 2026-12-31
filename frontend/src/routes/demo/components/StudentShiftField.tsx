import RadioCard from "@/routes/demo/components/RadioCard";
import RadioGroup from "@/routes/demo/components/RadioGroup";
import { StudentFormOptions } from "@/routes/demo/constants";
import { type StudentShift } from "@/shared/constants";
import LocalizedComponent from "@/shared/language/LocalizedComponent";

/** What the group needs: the chosen schedule, or undefined until there is one, whether to show the error that asks for one, and whom to tell when the visitor chooses another one. */
interface StudentShiftFieldProps {
  chosenShift?: StudentShift;
  shiftMissing: boolean;
  onChoose: (shift: StudentShift) => void;
}

/** The group of radios to choose the schedule of a student. */
export default class StudentShiftField extends LocalizedComponent<StudentShiftFieldProps> {
  /** Render a radio for each schedule, where the first one has the id of the field, to get the focus when none is chosen, and the error, if there is one. */
  render() {
    const { chosenShift, shiftMissing, onChoose } = this.props;
    const { studentShiftLabel, studentShifts, studentNoShiftChosen } =
      this.copy;
    return (
      <RadioGroup
        name="student.shift"
        legend={studentShiftLabel}
        error={shiftMissing ? studentNoShiftChosen : undefined}
      >
        <div className="mt-1.5 flex flex-wrap gap-2.5">
          {StudentFormOptions.SHIFTS.map((shift, index) => (
            <RadioCard
              key={shift}
              id={index === 0 ? "student.shift" : undefined}
              name="student.shift"
              value={shift}
              checked={shift === chosenShift}
              onChange={() => onChoose(shift)}
            >
              {studentShifts[shift]}
            </RadioCard>
          ))}
        </div>
      </RadioGroup>
    );
  }
}
