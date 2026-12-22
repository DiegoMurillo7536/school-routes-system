import { type SubmitEvent } from "react";
import { CompaniesApi, type RegisteredCompany } from "./CompaniesApi";
import CompanyConfirmation from "./CompanyConfirmation";
import DemoTextField from "./DemoTextField";
import LocalizedComponent from "./LocalizedComponent";

/** The state of DemoPage: the company selected for the demo, or undefined until one is registered. */
interface DemoPageState {
  selectedCompany?: RegisteredCompany;
}

/** Demo page content: the notice to use made-up data and the form to register a fake route company, replaced by a confirmation once the company is created. */
export default class DemoPage extends LocalizedComponent<
  object,
  DemoPageState
> {
  state: DemoPageState = {};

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
    const selectedCompany = await CompaniesApi.register({
      name: String(form.get("companyName")),
      address: String(form.get("address")),
      administrator: {
        name: String(form.get("administratorName")),
        role: String(form.get("role")),
      },
    });
    this.isRegistering = false;
    this.setState({ selectedCompany });
  };

  /** Render the heading and the notice with the form or the confirmation, inside the main landmark, in the left column on wide screens. */
  render() {
    const { demoHeading, demoNotice, demoFields, demoSubmit } = this.copy;
    const { selectedCompany } = this.state;
    return (
      <main className="flex-1 bg-white">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-2">
          <div>
            <h1 className="text-3xl leading-tight font-bold text-balance text-persian-blue-950 sm:text-4xl">
              {demoHeading}
            </h1>
            {selectedCompany ? (
              <CompanyConfirmation companyName={selectedCompany.name} />
            ) : (
              <>
                <p className="mt-3 text-[17px] leading-normal text-slate-700">
                  {demoNotice}
                </p>
                <form
                  onSubmit={this.registerCompany}
                  className="mt-6 flex flex-col gap-4.5"
                >
                  <DemoTextField
                    name="companyName"
                    copy={demoFields.companyName}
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
              </>
            )}
          </div>
        </div>
      </main>
    );
  }
}
