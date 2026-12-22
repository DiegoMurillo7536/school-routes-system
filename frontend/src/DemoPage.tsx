import { type RegisteredCompany } from "./CompaniesApi";
import CompanyBusIllustration from "./CompanyBusIllustration";
import CompanyConfirmation from "./CompanyConfirmation";
import CompanyForm from "./CompanyForm";
import LocalizedComponent from "./LocalizedComponent";

/** The state of DemoPage: the company name in the form and the company selected for the demo, or undefined until one is registered. */
interface DemoPageState {
  typedCompanyName: string;
  selectedCompany?: RegisteredCompany;
}

/** Demo page content: the notice to use made-up data and the form to register a fake route company, replaced by a confirmation once the company is created, beside a bus with the company name painted on it. */
export default class DemoPage extends LocalizedComponent<
  object,
  DemoPageState
> {
  state: DemoPageState = { typedCompanyName: "" };

  /** Keep the company name as the visitor writes it, to paint it on the bus. */
  private readonly followCompanyName = (typedCompanyName: string) => {
    this.setState({ typedCompanyName });
  };

  /** Select the company just registered, which replaces the form with the confirmation. */
  private readonly selectCompany = (selectedCompany: RegisteredCompany) => {
    this.setState({ selectedCompany });
  };

  /** Render the heading and the notice with the form or the confirmation, and the bus, inside the main landmark: in two columns on wide screens, with the bus on the right, and in one column with the bus last on the others. */
  render() {
    const { demoHeading, demoNotice } = this.copy;
    const { selectedCompany, typedCompanyName } = this.state;
    return (
      <main className="flex-1 bg-white">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-2">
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
                <CompanyForm
                  onCompanyNameChange={this.followCompanyName}
                  onRegistered={this.selectCompany}
                />
              </>
            )}
          </div>
          <CompanyBusIllustration
            companyName={selectedCompany?.name ?? typedCompanyName}
          />
        </div>
      </main>
    );
  }
}
