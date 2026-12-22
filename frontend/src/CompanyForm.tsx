import { type SubmitEvent } from "react";
import { CompaniesApi, type RegisteredCompany } from "./CompaniesApi";
import DemoTextField from "./DemoTextField";
import LocalizedComponent from "./LocalizedComponent";

/** What the form needs: whom to tell about the company name on every change, and about the company once the server has created it. */
interface CompanyFormProps {
  onCompanyNameChange: (companyName: string) => void;
  onRegistered: (company: RegisteredCompany) => void;
}

/** Form to register a fake route company with its administrator. */
export default class CompanyForm extends LocalizedComponent<CompanyFormProps> {
  /** Whether a registration is waiting for the server's answer. It is not state because a second submit must see it at once. */
  private isRegistering = false;

  /** Register the company in the form without reloading the page, unless a registration is already on its way. If it is not created, the form stays as the visitor left it. */
  private readonly registerCompany = async (
    event: SubmitEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    if (this.isRegistering) {
      return;
    }
    this.isRegistering = true;
    const form = new FormData(event.currentTarget);
    const company = await CompaniesApi.register({
      name: String(form.get("companyName")),
      address: String(form.get("address")),
      administrator: {
        name: String(form.get("administratorName")),
        role: String(form.get("role")),
      },
    });
    this.isRegistering = false;
    if (company) {
      this.props.onRegistered(company);
    }
  };

  /** Render the fields and the submit button. */
  render() {
    const { demoFields, demoSubmit } = this.copy;
    return (
      <form
        onSubmit={this.registerCompany}
        className="mt-6 flex flex-col gap-4.5"
      >
        <DemoTextField
          name="companyName"
          copy={demoFields.companyName}
          onValueChange={this.props.onCompanyNameChange}
        />
        <DemoTextField name="address" copy={demoFields.address} />
        <div className="grid gap-4.5 sm:grid-cols-2 sm:gap-4">
          <DemoTextField
            name="administratorName"
            copy={demoFields.administratorName}
          />
          <DemoTextField name="role" copy={demoFields.role} />
        </div>
        <button
          type="submit"
          className="mt-1.5 min-h-13 w-full cursor-pointer rounded-[14px] bg-persian-blue-600 px-6 font-display text-[17px] font-semibold text-white hover:bg-persian-blue-700 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-persian-blue-400"
        >
          {demoSubmit}
        </button>
      </form>
    );
  }
}
