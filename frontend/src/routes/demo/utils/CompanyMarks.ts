import { type RegisteredCompany } from "@/routes/demo/services/CompaniesApi";

/** The companies marked in a checklist, in the order they were marked. */
export class CompanyMarks {
  /** Return the marked companies with that one at the end, or without it if it was marked. */
  static toggle<Company extends RegisteredCompany>(
    marked: readonly Company[],
    company: Company,
  ): Company[] {
    return marked.some(({ id }) => id === company.id)
      ? marked.filter(({ id }) => id !== company.id)
      : [...marked, company];
  }
}
