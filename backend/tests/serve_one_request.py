"""Answer one GET /health with the app and the logging that uvicorn sets up."""

import uvicorn

from tests.api_support import ApiSupport
from tests.constants import RequestLoggingConstants

# Creating the configuration sets up uvicorn's logging, and loading it wraps the
# app, both as the uvicorn command does. Only the network is left out.
config = uvicorn.Config(RequestLoggingConstants.SERVED_APP)
config.load()
ApiSupport.send(config.loaded_app, "GET", RequestLoggingConstants.HEALTH_PATH)
