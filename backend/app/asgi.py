from app.companies import CompanyRepository
from app.database import Database
from app.main import SchoolRouteApi

database = Database()
app = SchoolRouteApi(
    database_check=database.is_reachable,
    company_registration=CompanyRepository(database).register,
).build()
