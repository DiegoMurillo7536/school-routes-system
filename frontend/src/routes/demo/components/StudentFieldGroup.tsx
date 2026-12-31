import DemoTextField from "@/routes/demo/components/DemoTextField";
import FormSection from "@/routes/demo/components/FormSection";
import StudentShiftField from "@/routes/demo/components/StudentShiftField";
import {
  StudentFieldLimits,
  StudentFormOptions,
} from "@/routes/demo/constants";
import { RequiredTextRules } from "@/routes/demo/utils/RequiredTextRules";
import {
  type StudentFieldErrors,
  type StudentFieldValues,
} from "@/routes/demo/utils/StudentFieldRules";
import {
  type StudentFieldName,
  type StudentGroup,
  type StudentShift,
} from "@/shared/constants";
import LocalizedComponent from "@/shared/language/LocalizedComponent";

/** What the group needs: which one it is, what each text field holds, why each rejected field was rejected, the chosen schedule, or undefined until there is one, and whom to tell when a text or the schedule changes. */
interface StudentFieldGroupProps {
  group: StudentGroup;
  values: StudentFieldValues;
  fieldErrors: StudentFieldErrors;
  shift?: StudentShift;
  onFieldChange: (name: StudentFieldName, value: string) => void;
  onShiftChoose: (shift: StudentShift) => void;
}

/** The fields about the student, or about its parent, in the form to register a student. */
export default class StudentFieldGroup extends LocalizedComponent<StudentFieldGroupProps> {
  /** Return the text of a field's error in the language of the page, or undefined if the field has none. */
  private errorText(name: StudentFieldName) {
    const reason = this.props.fieldErrors[name];
    if (reason === "taken") {
      const takenTexts: Partial<Record<StudentFieldName, string>> =
        this.copy.studentFieldsTaken;
      return takenTexts[name];
    }
    return (
      reason &&
      RequiredTextRules.errorText(
        reason,
        StudentFieldLimits.MAX_CHARACTERS[name],
        this.copy,
      )
    );
  }

  /** Render the text fields in two columns on wide screens, where the first one takes a whole row, and, for the student, the schedules. */
  render() {
    const { group, values, fieldErrors, shift, onFieldChange, onShiftChoose } =
      this.props;
    const { studentGroups, studentFields } = this.copy;
    return (
      <FormSection title={studentGroups[group]}>
        <div className="grid gap-4.5 sm:grid-cols-2 sm:gap-4 sm:[&>:first-child]:col-span-2">
          {StudentFormOptions.FIELDS[group].map((name) => (
            <DemoTextField
              key={name}
              name={name}
              copy={studentFields[name]}
              value={values[name] ?? ""}
              error={this.errorText(name)}
              onValueChange={(value) => onFieldChange(name, value)}
            />
          ))}
        </div>
        {group === "student" && (
          <StudentShiftField
            chosenShift={shift}
            shiftMissing={fieldErrors["student.shift"] !== undefined}
            onChoose={onShiftChoose}
          />
        )}
      </FormSection>
    );
  }
}
