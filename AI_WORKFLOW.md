# AI Workflow

## AI Tools Used

GitHub Copilot and AI coding assistance were used during development of this assignment.

## Where AI Materially Sped Up Development

AI assistance accelerated several implementation and documentation tasks, including:

- Generating the initial backend structure
- Creating the Mongoose User and Document models
- Implementing REST API controllers and routes
- Building the React Dashboard and DocumentEditor components
- Adding TipTap rich-text editing
- Implementing the TXT/MD file upload flow
- Implementing the document sharing flow
- Improving the CSS and UI presentation
- Writing project documentation and architecture notes
- Debugging and identifying issues during development

## What I Changed or Rejected

AI-generated code was reviewed and adapted rather than accepted blindly. The implementation was manually checked against the actual application and assignment scope. Examples include:

- Reviewing API routes against the actual Express route registration
- Adjusting frontend API calls and request handling
- Fixing user handling so the active user is dynamic instead of hardcoded
- Checking MongoDB data and the IDs of the seeded users
- Fixing and reviewing test-harness and implementation issues when test results did not match the production route or data
- Rejecting unnecessary complexity outside the assignment scope, such as production authentication and broader collaboration features

No private prompts, credentials, passwords, or connection strings are included in this document.

## Verification

Correctness was verified through a combination of local testing and manual review:

- Tested the APIs locally
- Tested MongoDB persistence
- Tested document creation, editing, saving, and reopening
- Tested TipTap rich-text formatting
- Tested `.txt` and `.md` file upload
- Tested sharing between the seeded users
- Tested the deployed application
- Ran automated tests and reviewed failures instead of accepting results blindly
- Checked frontend diagnostics and lint output where applicable

## Human Judgment

AI was used as a development accelerator. Product scope, architecture, tradeoffs, validation, debugging decisions, and the final implementation were reviewed manually to keep the solution aligned with the assignment and its 4-6 hour timebox.

## What I Would Improve

With more time, I would improve:

- Authentication
- Authorization
- Real-time collaboration
- More comprehensive automated tests
- Better file support
- Document versioning
