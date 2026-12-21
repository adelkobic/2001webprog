# AI log

I used Cursor for this project.

## Milestone 1

Tool: Cursor.

What it wrote: the folders, the static pages, the hash router, the navbar, and the ERD.

Main prompt: build a simple library SPA with HTML, CSS, and JavaScript. 

Mistake 1: The pages called a PHP API. This milestone does not have a backend yet. I took those calls out. The sample data is in JSON files, and login checks a hardcoded password in the browser.

Mistake 2: Genre was just a text field on the book, so the diagram only had four entities. Genre is its own table, and the book form uses a dropdown.

## Milestone 2

Tool: GitHub Copilot.

What it helped with: the MySQL schema and sample data, the shared PDO base DAO, and DAOs for users, genres, books, rentals, and reviews.

Main prompt: implement database creation and DAO CRUD for the library app, following the reference implementation including the five-table schema and using prepared statements.

Mistake 1: The initial DAO pass did not provide a general rental update method. I noticed while checking the required CRUD operations and added `RentalDao::update`.

Mistake 2: The first local setup draft included a real `config.php`. That file must not be committed, so I removed it and kept only `config.example.php`; users create their local config from the template.

## Milestone 3

Tool: GitHub Copilot.

What it helped with: Composer and FlightPHP setup, modular services and validation, CRUD routes, OpenAPI/Swagger, JWT route scaffolding, and the Open Library cover integration.

Main prompt: implement Milestone 3 on top of the existing static frontend, ERD, MySQL seed database, and Milestone 2 DAOs, while preserving the project architecture rules.

Mistake 1: Staff was able to call GET /users and receive 200, exposing the full user list, this has been limited to patrons only.

Mistake 2: The initial external API fallback returned an empty message and used the normal cache lifetime on failures. The final audit caught that the frontend could not explain the fallback; the Milestone 4 follow-up below adds user-facing feedback and a short error-cache lifetime.

Review follow-up: I corrected genre duplicate-error classification, added full rental updates with a separate return action, expanded the OpenAPI schemas/status documentation, and routed catalog cover lookups through the backend cover endpoint.

Additional UI follow-up: Swagger UI is now available from an admin-only SPA route. Cover requests use ISBN directly so static catalog data does not require a matching database row, and the backend falls back to Open Library's cover-image URL when its metadata endpoint is unavailable.

## Milestone 4

Tool: GitHub Copilot.

What it helped with: connecting the existing SPA to the FlightPHP API through frontend services; JWT login and registration; role-based navigation and backend authorization; request and error logging; and an admin review-management page.

Main prompt: connect every library entity and the Open Library cover feature to the API, use JWT on protected requests, enforce the existing role rules, and log requests, authentication failures, and server errors.

Mistake 1: The finished reference called a book-cover route by book ID, but this project's public endpoint accepts an ISBN query parameter. I checked the actual route and kept the existing ISBN endpoint, adapting the frontend service to it.

Mistake 2: The reference returned rentals with a PUT request containing only a status, but this project's validated update route requires all rental fields. I used the dedicated `PATCH /rentals/{id}/return` endpoint instead.

Mistake 3: The final audit found that fractional years and ratings were truncated, duplicate emails returned 400 instead of the documented 409, and review updates returned 201. I added strict integer validation, aligned duplicate-email responses with OpenAPI, and made review POST return 200 for an update and 201 for a new review.

Follow-up: Open Library failures now return a displayable message, are info-logged and error-logged, and use a short cache lifetime. A dedicated error middleware registers the API error and not-found handlers.

Review follow-up: The reference had no admin review CRUD screen and built an empty review-list query with an undefined book ID. I added the admin review screen and made the review service omit the filter when listing every review.
