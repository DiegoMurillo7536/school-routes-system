import ChangeSimulationLink from "@/routes/demo/components/ChangeSimulationLink";
import DemoTextField from "@/routes/demo/components/DemoTextField";
import LocalizedComponent from "@/shared/language/LocalizedComponent";

/** The simulation of a school: the link to change the simulation, the notice to use made-up data and the field for the name of the fake school. */
export default class SchoolSimulation extends LocalizedComponent {
  /** Render the link to change the simulation, the heading, the notice and the name field inside the main landmark, in the left one of two columns on wide screens and in one column on the others. */
  render() {
    const { demoNotice, schoolHeading, schoolNameField } = this.copy;
    return (
      <main className="flex-1 bg-white">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-start gap-12 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-2">
          <div>
            <ChangeSimulationLink />
            <h1 className="text-3xl leading-tight font-bold text-balance text-brand-950 sm:text-4xl">
              {schoolHeading}
            </h1>
            <p className="mt-3 text-lg leading-normal text-slate-700">
              {demoNotice}
            </p>
            <div className="mt-6">
              <DemoTextField name="schoolName" copy={schoolNameField} />
            </div>
          </div>
        </div>
      </main>
    );
  }
}
