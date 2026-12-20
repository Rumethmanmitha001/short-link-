# URL Shortener – Fault Tolerance Testing

## Objective

Verify the reliability, asynchronous communication and data persistence of the URL Shortener microservices architecture.

## Test Results

| Test ID | Test Scenario | Expected Result | Actual Result |
|---|---|---|---|
| TC01 | User login | Existing account works | Pending |
| TC02 | URL shortening | Short URL generated | Pending |
| TC03 | URL redirection | Original website opens | Pending |
| TC04 | Normal click processing | Analytics count increases | Pending |
| TC05 | Analytics Service failure | URL redirection continues | Pending |
| TC06 | Click during analytics failure | Events accumulate in RabbitMQ | Pending |
| TC07 | RabbitMQ restart | Confirmed persistent messages survive | Pending |
| TC08 | Analytics Service recovery | Waiting messages are processed | Pending |
| TC09 | Application restart | PostgreSQL data remains available | Pending |

## Technologies Tested

- Docker and Docker Compose
- Node.js microservices
- Python FastAPI
- RabbitMQ and AMQP
- PostgreSQL
- Nginx reverse proxy

## Known Limitations

- RabbitMQ producer requires manual reconnection after broker failure.
- Duplicate event protection is not yet implemented.
- Dead-letter queues are not yet configured.
- Automated testing and CI/CD are planned for future development.

## Conclusion

Update this section after completing all test cases and verifying the actual results.