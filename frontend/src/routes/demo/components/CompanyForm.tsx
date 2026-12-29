import { createRef, type SubmitEvent } from "react";
import {
  CompaniesApi,
  type LocatedCompany,
} from "@/routes/demo/services/CompaniesApi";
import {
  CompanyFieldRules,
  type FieldErrors,
  type FieldName,
} from "@/routes/demo/utils/CompanyFieldRules";
import { RequiredTextRules } from "@/routes/demo/utils/RequiredTextRules";
import { CompanyFieldLimits } from "@/routes/demo/constants";
import DemoTextField from "@/routes/demo/components/DemoTextField";
import FailureAlert from "@/routes/demo/components/FailureAlert";
import LocalizedComponent from "@/shared/language/LocalizedComponent";
import PrimaryButton from "@/routes/demo/components/PrimaryButton";
import SecondaryButton from "@/routes/demo/components/SecondaryButton";

/** What the form needs: whom to tell about the company once the server has created it, with the address the visitor typed, and, optionally, about the company name on every change and when the visitor cancels, and whether the company also gets an invented bus, which it does not by default. Without onCancel, the form has no button to cancel. */
interface CompanyFormProps {
  withBus?: boolean;
  onCompanyNameChange?: (companyName: string) => void;
  onRegistered: (company: LocatedCompany) => void;
  onCancel?: () => void;
}

/** The state of CompanyForm: why each rejected field was rejected and whether the last registration failed for a reason that is not about a field. It holds the facts and not their texts, so the errors follow the language of the page. */
interface CompanyFormState {
  fieldErrors: FieldErrors;
  savingFailed: boolean;
}

/** Form to register a fake route company with its administrator. */
export default class CompanyForm extends LocalizedComponent<
  CompanyFormProps,
  CompanyFormState
> {
  state: CompanyFormState = { fieldErrors: {}, savingFailed: false };

  /** The form element, to find the field that gets the focus. */
  private readonly formElement = createRef<HTMLFormElement>();

  /** Whether a registration is waiting for the server's answer. It is not state because a second submit must see it at once. */
  private isRegistering = false;

  /** Register the company in the form without reloading the page, unless a registration is already on its way or a value breaks the rules. If it is not created, the form stays as the visitor left it, with an error on each field that was rejected or, if no field is to blame, an alert that saving failed. */
  private readonly registerCompany = async (
    event: SubmitEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    if (this.isRegistering) {
      return;
    }
    const values = CompanyForm.valuesIn(event.currentTarget);
    const fieldErrors = CompanyFieldRules.check(values);
    this.setState(
      { fieldErrors, savingFailed: false },
      this.focusFirstRejectedField,
    );
    if (Object.values(fieldErrors).some((reason) => reason !== undefined)) {
      return;
    }
    this.isRegistering = true;
    const result = await CompaniesApi.register({
      name: values.companyName,
      address: values.address,
      administrator: { name: values.administratorName, role: values.role },
      ...(this.props.withBus && { with_bus: true }),
    });
    this.isRegistering = false;
    if (result.status === "created") {
      this.props.onRegistered({
        ...result.company,
        address: values.address,
      });
    } else if (result.status === "nameTaken") {
      this.setState(
        { fieldErrors: { companyName: "nameTaken" } },
        this.focusFirstRejectedField,
      );
    } else {
      this.setState({ savingFailed: true });
    }
  };

  /** Tell that the visitor cancelled, unless a registration is on its way, because it can no longer be stopped. */
  private readonly cancel = () => {
    if (!this.isRegistering) {
      this.props.onCancel?.();
    }
  };

  /** Return what each field of the form holds, without outer spaces. */
  private static valuesIn(form: HTMLFormElement): Record<FieldName, string> {
    const data = new FormData(form);
    /** Return the trimmed value of one field. */
    const valueOf = (name: FieldName) => String(data.get(name)).trim();
    return {
      companyName: valueOf("companyName"),
      address: valueOf("address"),
      administratorName: valueOf("administratorName"),
      role: valueOf("role"),
    };
  }

  /** Move the keyboard focus to the first field with an error, in the order of the form, if there is one. */
  private readonly focusFirstRejectedField = () => {
    this.formElement.current
      ?.querySelector<HTMLInputElement>('[aria-invalid="true"]')
      ?.focus();
  };

  /** Move the keyboard focus to the first field, for a visitor sent to the form from elsewhere on the page. */
  focusFirstField() {
    this.formElement.current?.querySelector("input")?.focus();
  }

  /** Remove the error of the field that changed, which was about its previous value, and pass on the company name if it is the one that changed. */
  private changeField(name: FieldName, value: string) {
    this.setState(({ fieldErrors }) => ({
      fieldErrors: { ...fieldErrors, [name]: undefined },
    }));
    if (name === "companyName") {
      this.props.onCompanyNameChange?.(value);
    }
  }

  /** Return the text of a field's error in the language of the page, or undefined if the field has none. */
  private errorText(name: FieldName) {
    const reason = this.state.fieldErrors[name];
    if (reason === "nameTaken") {
      return this.copy.demoFieldErrors.nameTaken;
    }
    return (
      reason &&
      RequiredTextRules.errorText(
        reason,
        CompanyFieldLimits.MAX_CHARACTERS[name],
        this.copy,
      )
    );
  }

  /** Return what every field needs: its name, its copy, the text of its error, if it was rejected, and what to do when it changes. */
  private fieldProps(name: FieldName) {
    return {
      name,
      copy: this.copy.demoFields[name],
      error: this.errorText(name),
      /** Handle the new value of this field. */
      onValueChange: (value: string) => this.changeField(name, value),
    };
  }

  /** Render the fields, the alert that saving failed and the buttons. The alert shares a box with the buttons so that it takes no space while it is empty. */
  render() {
    return (
      <form
        ref={this.formElement}
        onSubmit={this.registerCompany}
        className="mt-6 flex flex-col gap-4.5"
      >
        <DemoTextField {...this.fieldProps("companyName")} />
        <DemoTextField {...this.fieldProps("address")} />
        <div className="grid gap-4.5 sm:grid-cols-2 sm:gap-4">
          <DemoTextField {...this.fieldProps("administratorName")} />
          <DemoTextField {...this.fieldProps("role")} />
        </div>
        <div className="mt-1.5">
          <FailureAlert
            message={
              this.state.savingFailed ? this.copy.demoSavingFailed : undefined
            }
          />
          <div className="flex gap-3">
            {this.props.onCancel && (
              <SecondaryButton type="button" onClick={this.cancel}>
                {this.copy.demoCancel}
              </SecondaryButton>
            )}
            <PrimaryButton type="submit">{this.copy.demoSubmit}</PrimaryButton>
          </div>
        </div>
      </form>
    );
  }
}
