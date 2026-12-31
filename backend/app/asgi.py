from app.buses import BusRepository
from app.companies import CompanyRepository
from app.database import Database
from app.logging_setup import LoggingSetup
from app.main import SchoolRouteApi
from app.schools import SchoolRepository
from app.students import StudentRepository

LoggingSetup.configure()

database = Database()
companies = CompanyRepository(database)
schools = SchoolRepository(database)
buses = BusRepository(database)
students = StudentRepository(database)
app = SchoolRouteApi(
    database_check=database.is_reachable,
    company_registration=companies.register,
    newest_companies=companies.newest,
    school_creation=schools.create,
    newest_schools=schools.newest,
    school_companies_replacement=schools.replace_companies,
    bus_saving=buses.save,
    newest_buses=buses.newest,
    student_saving=students.save,
    newest_students=students.newest,
    company_student_saving=students.save_in_bus,
    newest_company_students=students.newest_of_company,
    newest_company_schools=schools.newest_of_company,
).build()
