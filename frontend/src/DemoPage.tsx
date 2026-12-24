import { type RegisteredCompany } from "./CompaniesApi";
import CompanyBusIllustration from "./CompanyBusIllustration";
import CompanyConfirmation from "./CompanyConfirmation";
import CompanyForm from "./CompanyForm";
import CompanyList from "./CompanyList";
import CompanyTaskSwitch from "./CompanyTaskSwitch";
import { CompanyTaskOptions, type CompanyTask } from "./constants";
import LocalizedComponent from "./LocalizedComponent";

/** The state of DemoPage: the task the visitor is on, the company name in the form and the company selected for the demo, or undefined until one is registered. */
interface DemoPageState {
  task: CompanyTask;
  typedCompanyName: string;
  selectedCompany?: RegisteredCompany;
}

/** Demo page content: the notice to use made-up data, the switch between registering a fake route company and choosing an existing one, and the form or the list for it, replaced by a confirmation once the company is created, beside a bus with the company name painted on it. */
export default class DemoPage extends LocalizedComponent<
  object,
  DemoPageState
> {
  state: DemoPageState = {
    task: CompanyTaskOptions.DEFAULT,
    typedCompanyName: "",
  };

  /** Change to the task the visitor chose. */
  private readonly changeTask = (task: CompanyTask) => {
    this.setState({ task });
  };

  /** Keep the company name as the visitor writes it, to paint it on the bus. */
  private readonly followCompanyName = (typedCompanyName: string) => {
    this.setState({ typedCompanyName });
  };

  /** Select the company just registered, which replaces the switch and what is below it with the confirmation. */
  private readonly selectCompany = (selectedCompany: RegisteredCompany) => {
    this.setState({ selectedCompany });
  };

  /** Render the heading, the notice with the switch and the form or the list of companies, or the confirmation, and the bus, inside the main landmark: in two columns on wide screens, with the bus on the right, and in one column with the bus last on the others. The form is only hidden while the visitor is on the other task, so that it keeps what they typed. The list is only on the page while its task is open, so that it loads again each time. */
  render() {
    const { demoHeading, demoNotice } = this.copy;
    const { selectedCompany, task, typedCompanyName } = this.state;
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
                <CompanyTaskSwitch
                  task={task}
                  onTaskChange={this.changeTask}
                />
                <div hidden={task !== "register"}>
                  <CompanyForm
                    onCompanyNameChange={this.followCompanyName}
                    onRegistered={this.selectCompany}
                  />
                </div>
                {task === "choose" && <CompanyList />}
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
