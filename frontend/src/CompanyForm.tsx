import { createRef, type SubmitEvent } from "react";
import { CompaniesApi, type RegisteredCompany } from "./CompaniesApi";
import DemoTextField from "./DemoTextField";
import LocalizedComponent from "./LocalizedComponent";
import { type PageCopy } from "./translationConstants";

/** What the form needs: whom to tell about the company name on every change, and about the company once the server has created it. */
interface CompanyFormProps {
  onCompanyNameChange: (companyName: string) => void;
  onRegistered: (company: RegisteredCompany) => void;
}

/** The name that identifies each field in the form and in the page copy. */
type FieldName = keyof PageCopy["demoFields"];

/** The state of CompanyForm: why each rejected field was rejected, by field name. It holds the reasons and not their texts, so the errors follow the language of the page. */
interface CompanyFormState {
  fieldErrors: Partial<Record<FieldName, keyof PageCopy["demoFieldErrors"]>>;
}

/** Form to register a fake route company with its administrator. */
export default class CompanyForm extends LocalizedComponent<
  CompanyFormProps,
  CompanyFormState
> {
  state: CompanyFormState = { fieldErrors: {} };

  /** The company name input, to move the focus there when the name is rejected. */
  private readonly companyNameInput = createRef<HTMLInputElement>();

  /** Whether a registration is waiting for the server's answer. It is not state because a second submit must see it at once. */
  private isRegistering = false;

  /** Register the company in the form without reloading the page, unless a registration is already on its way. If it is not created, the form stays as the visitor left it, with the error on the company name if another company has it. */
  private readonly registerCompany = async (
    event: SubmitEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    if (this.isRegistering) {
      return;
    }
    this.isRegistering = true;
    this.setState({ fieldErrors: {} });
    const form = new FormData(event.currentTarget);
    const result = await CompaniesApi.register({
      name: String(form.get("companyName")),
      address: String(form.get("address")),
      administrator: {
        name: String(form.get("administratorName")),
        role: String(form.get("role")),
      },
    });
    this.isRegistering = false;
    if (result.status === "created") {
      this.props.onRegistered(result.company);
    } else if (result.status === "nameTaken") {
      this.setState(
        { fieldErrors: { companyName: "nameTaken" } },
        this.focusCompanyName,
      );
    }
  };

  /** Move the keyboard focus to the company name. */
  private readonly focusCompanyName = () => {
    this.companyNameInput.current?.focus();
  };

  /** Remove the error of the company name, which was about the previous one, and pass on the new name. */
  private readonly changeCompanyName = (companyName: string) => {
    this.setState(({ fieldErrors }) => ({
      fieldErrors: { ...fieldErrors, companyName: undefined },
    }));
    this.props.onCompanyNameChange(companyName);
  };

  /** Return what every field needs: its name, its copy and the text of its error, if it was rejected. */
  private fieldProps(name: FieldName) {
    const { demoFields, demoFieldErrors } = this.copy;
    const reason = this.state.fieldErrors[name];
    return {
      name,
      copy: demoFields[name],
      error: reason && demoFieldErrors[reason],
    };
  }

  /** Render the fields and the submit button. */
  render() {
    return (
      <form
        onSubmit={this.registerCompany}
        className="mt-6 flex flex-col gap-4.5"
      >
        <DemoTextField
          {...this.fieldProps("companyName")}
          inputRef={this.companyNameInput}
          onValueChange={this.changeCompanyName}
        />
        <DemoTextField {...this.fieldProps("address")} />
        <div className="grid gap-4.5 sm:grid-cols-2 sm:gap-4">
          <DemoTextField {...this.fieldProps("administratorName")} />
          <DemoTextField {...this.fieldProps("role")} />
        </div>
        <button
          type="submit"
          className="mt-1.5 min-h-13 w-full cursor-pointer rounded-[14px] bg-persian-blue-600 px-6 font-display text-[17px] font-semibold text-white hover:bg-persian-blue-700 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-persian-blue-400"
        >
          {this.copy.demoSubmit}
        </button>
      </form>
    );
  }
}
