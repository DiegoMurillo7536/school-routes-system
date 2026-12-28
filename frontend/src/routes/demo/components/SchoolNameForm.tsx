import { type SubmitEventHandler } from "react";
import DemoTextField from "@/routes/demo/components/DemoTextField";
import PrimaryButton from "@/routes/demo/components/PrimaryButton";
import { SchoolNameLimit } from "@/routes/demo/constants";
import {
  type FieldErrorReason,
  RequiredTextRules,
} from "@/routes/demo/utils/RequiredTextRules";
import LocalizedComponent from "@/shared/language/LocalizedComponent";

/** What the form needs: why the name was rejected, by the rules or by the server, or undefined if it was not, whom to tell about the name on every change, and what to do when the visitor continues. */
interface SchoolNameFormProps {
  error?: FieldErrorReason;
  onNameChange: (schoolName: string) => void;
  onSubmit: SubmitEventHandler<HTMLFormElement>;
}

/** Form to name a fake school, the first step to create it. */
export default class SchoolNameForm extends LocalizedComponent<SchoolNameFormProps> {
  /** Return the text of the error in the language of the page, or undefined if the name has none. */
  private errorText() {
    const { error } = this.props;
    if (error === "nameTaken") {
      return this.copy.schoolNameTaken;
    }
    return (
      error &&
      RequiredTextRules.errorText(
        error,
        SchoolNameLimit.MAX_CHARACTERS,
        this.copy,
      )
    );
  }

  /** Render the field for the name and the button that continues to the next step. */
  render() {
    const { onNameChange, onSubmit } = this.props;
    return (
      <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-4.5">
        <DemoTextField
          name="schoolName"
          copy={this.copy.schoolNameField}
          error={this.errorText()}
          onValueChange={onNameChange}
        />
        <PrimaryButton type="submit">{this.copy.schoolContinue}</PrimaryButton>
      </form>
    );
  }
}
