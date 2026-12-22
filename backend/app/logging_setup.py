import logging

from app.constants import RequestLoggingConstants


class LoggingSetup:
    """The logging of this package, which uvicorn does not configure."""

    @staticmethod
    def configure() -> None:
        """Write the package's records from INFO up to stderr, each one once."""
        logger = logging.getLogger(RequestLoggingConstants.APP_LOGGER_NAME)
        logger.setLevel(logging.INFO)
        if logger.handlers:
            return
        handler = logging.StreamHandler()
        handler.setFormatter(logging.Formatter(RequestLoggingConstants.LINE_FORMAT))
        logger.addHandler(handler)
