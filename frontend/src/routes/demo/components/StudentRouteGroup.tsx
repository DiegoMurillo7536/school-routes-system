import FormSection from "@/routes/demo/components/FormSection";
import RadioGroup from "@/routes/demo/components/RadioGroup";
import RouteOptionCard from "@/routes/demo/components/RouteOptionCard";
import { BusColorOptions } from "@/routes/demo/constants";
import {
  type ChosenRoute,
  type RouteOptions,
} from "@/routes/demo/services/RouteOptionsApi";
import { type StudentFieldErrors } from "@/routes/demo/utils/StudentFieldRules";
import { type BusColor, type StudentRouteField } from "@/shared/constants";
import Bus from "@/shared/drawings/Bus";
import LocalizedComponent from "@/shared/language/LocalizedComponent";

/** What the group needs: the schools and the buses to offer, the chosen ones, if any, why each field was rejected, and whom to tell what the visitor chooses. */
interface StudentRouteGroupProps {
  options: RouteOptions;
  route: Partial<ChosenRoute>;
  fieldErrors: StudentFieldErrors;
  onChoose: (chosen: Partial<ChosenRoute>) => void;
}

/** The fields to choose the school and the bus of a student, which only a company has in its form. */
export default class StudentRouteGroup extends LocalizedComponent<StudentRouteGroupProps> {
  /** Return the text of a field's error in the language of the page, or undefined if the field has none. */
  private errorText(field: StudentRouteField) {
    const reason = this.props.fieldErrors[field];
    const { studentRouteMissing, studentRouteRejected } = this.copy;
    return (
      reason &&
      (reason === "taken" ? studentRouteRejected : studentRouteMissing)[field]
    );
  }

  /** Render a card for each school, in two columns on wide screens. */
  private renderSchools() {
    const { options, route, onChoose } = this.props;
    return (
      <RadioGroup
        name="school"
        legend={this.copy.studentRouteFields.school}
        error={this.errorText("school")}
      >
        <div className="mt-1.5 grid gap-2.5 sm:grid-cols-2">
          {options.schools.map((school, index) => (
            <RouteOptionCard
              key={school.id}
              field="school"
              first={index === 0}
              optionId={school.id}
              name={school.name}
              chosen={school.id === route.school?.id}
              onChoose={() => onChoose({ school })}
            />
          ))}
        </div>
      </RadioGroup>
    );
  }

  /** Render a small bus of that color, hidden from assistive technology because it is only decoration. */
  private renderBusPicture(color: BusColor) {
    return (
      <svg viewBox="0 0 512 284" width="90" height="50" aria-hidden="true" className="shrink-0">
        <Bus x={252} y={268} paint={BusColorOptions.PAINTS[color]} />
      </svg>
    );
  }

  /** Render a card for each bus, with its plate, its model and its picture. */
  private renderBuses() {
    const { options, route, onChoose } = this.props;
    return (
      <RadioGroup
        name="bus"
        legend={this.copy.studentRouteFields.bus}
        error={this.errorText("bus")}
      >
        <div className="mt-1.5 grid gap-2.5">
          {options.buses.map((bus, index) => (
            <RouteOptionCard
              key={bus.id}
              field="bus"
              first={index === 0}
              optionId={bus.id}
              name={bus.plate}
              detail={bus.model}
              picture={this.renderBusPicture(bus.color)}
              chosen={bus.id === route.bus?.id}
              onChoose={() => onChoose({ bus })}
            />
          ))}
        </div>
      </RadioGroup>
    );
  }

  /** Render the schools above the buses. */
  render() {
    return (
      <FormSection title={this.copy.studentRouteGroup}>
        {this.renderSchools()}
        {this.renderBuses()}
      </FormSection>
    );
  }
}
