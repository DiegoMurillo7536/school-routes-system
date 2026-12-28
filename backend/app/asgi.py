from app.buses import BusRepository
from app.companies import CompanyRepository
from app.database import Database
from app.logging_setup import LoggingSetup
from app.main import SchoolRouteApi
from app.schools import SchoolRepository

LoggingSetup.configure()

database = Database()
companies = CompanyRepository(database)
schools = SchoolRepository(database)
buses = BusRepository(database)
app = SchoolRouteApi(
    database_check=database.is_reachable,
    company_registration=companies.register,
    newest_companies=companies.newest,
    school_creation=schools.create,
    bus_saving=buses.save,
    newest_buses=buses.newest,
).build()
