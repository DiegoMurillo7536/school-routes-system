import { createRef, type ReactNode } from "react";
import CompanyForm from "@/routes/demo/components/CompanyForm";
import { SecondaryLook } from "@/routes/demo/constants";
import { type LocatedCompany } from "@/routes/demo/services/CompaniesApi";
import LocalizedComponent from "@/shared/language/LocalizedComponent";

/** What the adder needs: whether the company would be the first one in the list, whom to tell about the company once it is registered, and the buttons to show below its own, except while the form is open. */
interface CompanyAdderProps {
  isFirst: boolean;
  onAdded: (company: LocatedCompany) => void;
  children: ReactNode;
}

/** The state of CompanyAdder: whether the form is open. */
interface CompanyAdderState {
  formOpen: boolean;
}

/** The button to register a company that is missing in a list, replaced by the form while it is open. The company is registered with an invented bus. */
export default class CompanyAdder extends LocalizedComponent<
  CompanyAdderProps,
  CompanyAdderState
> {
  state: CompanyAdderState = { formOpen: false };

  /** The button that opens the form, to move the focus to it. */
  private readonly openButton = createRef<HTMLButtonElement>();

  /** The form, to move the focus to it. */
  private readonly companyForm = createRef<CompanyForm>();

  /** Move the keyboard focus to the button that opens the form, unless the form is open. */
  readonly focusButton = () => {
    this.openButton.current?.focus();
  };

  /** Open the form with the focus on its first field. */
  private readonly openForm = () => {
    this.setState({ formOpen: true }, () =>
      this.companyForm.current?.focusFirstField(),
    );
  };

  /** Close the form without registering a company and give the focus back to the button that opened it. */
  private readonly cancelForm = () => {
    this.setState({ formOpen: false }, this.focusButton);
  };

  /** Close the form and pass on the company just registered, whose receiver decides where the focus goes. */
  private readonly addCompany = (company: LocatedCompany) => {
    this.setState({ formOpen: false });
    this.props.onAdded(company);
  };

  /** Render the form or the button that opens it with the other buttons. */
  render() {
    if (this.state.formOpen) {
      return (
        <CompanyForm
          ref={this.companyForm}
          withBus
          onRegistered={this.addCompany}
          onCancel={this.cancelForm}
        />
      );
    }
    const { isFirst, children } = this.props;
    const { schoolRegisterFirstCompany, schoolRegisterCompany } = this.copy;
    return (
      <>
        <button
          ref={this.openButton}
          type="button"
          onClick={this.openForm}
          className={`mt-4.5 min-h-12 w-full cursor-pointer border-dashed ${SecondaryLook.CLASSES}`}
        >
          {isFirst ? schoolRegisterFirstCompany : schoolRegisterCompany}
        </button>
        {children}
      </>
    );
  }
}
