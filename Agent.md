# Goal 
Need to create a design token export system for a medium sized company using microfrontends.

# Architechure

Shell app loads manifest json file and render reactjs microfrontends in a shadowdom created as custom element - web component.

# concepts 
- create tokens from JSON files
- framework agnostic approach
- create a CSS variable file
- create a sass variable
- create a typscript constant file
- Define multiple themes with light and dark variants
- create a tailwind css v4 config using generated CSS variables
- Create tailwind CSS v4 theme files with light & dark variants
- should support :host and document to support shadow DOM & HTML document roots
- Use style dictionary library fro creating the design tokens
- Use each build types as in a seperated build config file for style dictionary

# Constrains in the exported token variables
- Define primary tokens - colors, typography, spacing, font-styles, elevation
- Define commonly used sematic tokens based on the primary tokens
- Follow some set of naming convension for the primary tokens
- provide a option to prefix some string for css variables
- provide linting and validation of input JSON to avoid any duplication, invalid naming convension.

# Preview
create a preview page to check each variable - via some build pipelines using markdown or HTML

# project contraints

build the setup & project using typescript and proper typing. Create approaproate folder for JSONs, buidl file, and want to distribute this project as NPM package. lookig for Long-term, low maiantance, less-dependency project.


