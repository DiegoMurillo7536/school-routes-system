import { createRef } from "react";
import CompanyBuses from "@/routes/demo/components/CompanyBuses";
import {
  type ListedCompany,
  type RegisteredCompany,
} from "@/routes/demo/services/CompaniesApi";
import CompanyBusIllustration from "@/routes/demo/components/CompanyBusIllustration";
import CompanyForm from "@/routes/demo/components/CompanyForm";
import CompanyList from "@/routes/demo/components/CompanyList";
import SimulationPage from "@/routes/demo/components/SimulationPage";
import TaskSwitch from "@/routes/demo/components/TaskSwitch";
import { SelectionTaskOptions } from "@/routes/demo/constants";
import { type SelectionTask } from "@/shared/constants";
import LocalizedComponent from "@/shared/language/LocalizedComponent";

/** The state of CompanySimulation: the task the visitor is on, the company name in the form, the company chosen in the list, or undefined while none is, the company selected for the demo, or undefined until one is registered or confirmed in the list, and whether it was registered. */
interface CompanySimulationState {
  task: SelectionTask;
  typedCompanyName: string;
  chosenCompany?: ListedCompany;
  selectedCompany?: RegisteredCompany;
  justRegistered: boolean;
}

/** The simulation of a route company: the page of a simulation with the switch between registering a fake route company and choosing an existing one, and the form or the list for it, beside a bus with the company name painted on it. Once a company is selected, its buses replace it. */
export default class CompanySimulation extends LocalizedComponent<
  object,
  CompanySimulationState
> {
  state: CompanySimulationState = {
    task: SelectionTaskOptions.DEFAULT,
    typedCompanyName: "",
    justRegistered: false,
  };

  /** The form, to move the focus to it. */
  private readonly companyForm = createRef<CompanyForm>();

  /** Change to the task the visitor chose, with no company chosen in the list. Pressing the current task again changes nothing. */
  private readonly changeTask = (task: SelectionTask) => {
    if (task !== this.state.task) {
      this.setState({ task, chosenCompany: undefined });
    }
  };

  /** Open the form with the focus on its first field, once it is no longer hidden. */
  private readonly openForm = () => {
    this.setState({ task: "register", chosenCompany: undefined }, () =>
      this.companyForm.current?.focusFirstField(),
    );
  };

  /** Keep the company the visitor chose in the list, to check its card and paint its name on the bus. */
  private readonly chooseCompany = (chosenCompany: ListedCompany) => {
    this.setState({ chosenCompany });
  };

  /** Keep the company name as the visitor writes it, to paint it on the bus. */
  private readonly followCompanyName = (typedCompanyName: string) => {
    this.setState({ typedCompanyName });
  };

  /** Select the company just registered, which opens the steps to register its first bus. */
  private readonly selectRegistered = (selectedCompany: RegisteredCompany) => {
    this.setState({ selectedCompany, justRegistered: true });
  };

  /** Select the company confirmed in the list, which opens its buses. */
  private readonly selectListed = (selectedCompany: RegisteredCompany) => {
    this.setState({ selectedCompany });
  };

  /** Return the company name to paint on the bus: the typed name while registering and the chosen company's in the list. It is empty when there is none, so that the bus shows the default name. */
  private get busCompanyName() {
    const { chosenCompany, task, typedCompanyName } = this.state;
    return task === "register" ? typedCompanyName : (chosenCompany?.name ?? "");
  }

  /** Render the page of the simulation with the switch and the form or the list of companies, and with the bus as its drawing, or the buses of the company once one is selected. The form is only hidden while the visitor is on the other task, so that it keeps what they typed. The list is only on the page while its task is open, so that it loads again each time. */
  render() {
    const { chosenCompany, justRegistered, selectedCompany, task } = this.state;
    if (selectedCompany) {
      return (
        <CompanyBuses
          company={selectedCompany}
          justRegistered={justRegistered}
        />
      );
    }
    const { demoHeading, demoTaskSwitchName, demoTasks } = this.copy;
    return (
      <SimulationPage
        heading={demoHeading}
        drawing={<CompanyBusIllustration companyName={this.busCompanyName} />}
      >
        <TaskSwitch
          name={demoTaskSwitchName}
          labels={demoTasks}
          task={task}
          onTaskChange={this.changeTask}
        />
        <div hidden={task !== "register"}>
          <CompanyForm
            ref={this.companyForm}
            onCompanyNameChange={this.followCompanyName}
            onRegistered={this.selectRegistered}
          />
        </div>
        {task === "choose" && (
          <CompanyList
            chosenCompany={chosenCompany}
            onChoose={this.chooseCompany}
            onConfirm={this.selectListed}
            onRegister={this.openForm}
          />
        )}
      </SimulationPage>
    );
  }
}
