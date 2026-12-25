import DemoTextField from "@/routes/demo/components/DemoTextField";
import SimulationPage from "@/routes/demo/components/SimulationPage";
import LocalizedComponent from "@/shared/language/LocalizedComponent";

/** The simulation of a school: the page of a simulation with the field for the name of the fake school. */
export default class SchoolSimulation extends LocalizedComponent {
  /** Render the name field in the page of the simulation. */
  render() {
    const { schoolHeading, schoolNameField } = this.copy;
    return (
      <SimulationPage heading={schoolHeading}>
        <div className="mt-6">
          <DemoTextField name="schoolName" copy={schoolNameField} />
        </div>
      </SimulationPage>
    );
  }
}
