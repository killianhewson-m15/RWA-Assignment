# Test Plan

## Aim

Check that the laptop management app works correctly, saves changes in
PocketBase and handles different user inputs.

## Approach

Use Playwright tests stored in the tests folder.

Tests will check pages, user interactions, API responses and saved data.
These include browser and integration tests covering the full application
flow.

Run the app and PocketBase locally before testing. Redis and the chart
CDNs must also be available for the relevant tests.

Use AI to help identify input variations and generate tests. Review the
generated tests against the assignment requirements and run them to
check their results.

## Planned Tests

| Area | Checks | Expected result |
| --- | --- | --- |
| Home | Heading, welcome text and image | Homepage content and image load |
| Redis | Homepage API response and displayed text | Cached content is returned and displayed |
| Navigation | Home, Products and Add laptop links | Correct pages open |
| Products | Catalogue and database records | Stored laptops appear with their details |
| Product details | Valid, missing and unknown IDs | Correct laptop appears or a clear error is shown |
| Add laptop | Page, fields and valid submission | Laptop is created and appears after reloading |
| Required fields | Empty values and spaces-only text | Invalid submission is rejected |
| Brand | Dell, Lenovo, Acer and an unsupported value | Supported brands are accepted and other values rejected |
| Price | Positive values, zero, negatives, non-numeric values and excess decimal places | Only positive prices with at most two decimal places are accepted |
| Text inputs | Short text, long text, numbers, punctuation, Unicode and HTML-like text | Accepted text is preserved and displayed safely, or invalid text is clearly rejected |
| Edit laptop | Existing values, valid changes and invalid input | Valid changes persist and invalid changes are rejected |
| Delete laptop | Delete a temporary record and reload | Record is removed from the catalogue and database |
| Brand counts | Compare API counts with product records | Counts match the database |
| Admin charts | Chart.js bar chart and Chartist line chart | Both charts render using the returned brand counts |
| Responsive layout | Desktop and mobile viewport | Main pages and controls remain usable |

## Test Data

The starting catalogue contains ten laptops:
four Dell, four Lenovo and two Acer.

Tests that create records will use unique model names so that test
records can be identified.

Only temporary test records will be edited or deleted. Tests will clean
up records they create. Check that the original ten laptops remain
after testing.

Long input tests will check the application's actual behaviour.
No maximum text length has currently been specified.

## Results and Evidence

Generate a Playwright HTML report showing the result of each test.

Record failures, fix the cause and rerun the affected tests.
Run the full test suite before submission.

Include the test code and actual test output in the submission PDF.

Passing browser tests demonstrates the tested behaviours. It does not
by itself prove 100% statement or branch coverage.