import { type SubmitEvent } from "react";
import DemoTextField from "./DemoTextField";
import LocalizedComponent from "./LocalizedComponent";

/** Demo page content: the notice to use made-up data and the form to register a fake route company. */
export default class DemoPage extends LocalizedComponent {
  /** Keep the browser from reloading the page on submit, which would lose what the visitor typed. */
  private readonly stayOnPage = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
  };

  /** Render the heading, the notice and the form inside the main landmark, in the left column on wide screens. */
  render() {
    const { demoHeading, demoNotice, demoFields, demoSubmit } = this.copy;
    return (
      <main className="flex-1 bg-white">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-2">
          <div>
            <h1 className="text-3xl leading-tight font-bold text-balance text-persian-blue-950 sm:text-4xl">
              {demoHeading}
            </h1>
            <p className="mt-3 text-[17px] leading-normal text-slate-700">
              {demoNotice}
            </p>
            <form
              onSubmit={this.stayOnPage}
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
          </div>
        </div>
      </main>
    );
  }
}
