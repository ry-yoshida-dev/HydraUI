# src

## Overview

Sources of the demo page.

## Components

| Component                                                                                    | Responsibility                                                   |
| -------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| [main.tsx](main.tsx)                                                                         | Mounting the page, or the setting it cannot use                  |
| [App.tsx](App.tsx)                                                                           | Config explorer beside the place of the application's view       |
| [AppProps.ts](AppProps.ts)                                                                   | Props of `App`                                                   |
| [serverUrlOf.ts](serverUrlOf.ts)                                                             | Config server address from the environment                       |
| [docPlacementOf.ts](docPlacementOf.ts)                                                       | Where explanations open, from the `docPlacement` query parameter |
| [serverUrlOf.test.ts](serverUrlOf.test.ts), [docPlacementOf.test.ts](docPlacementOf.test.ts) | Tests                                                            |
| [app.css](app.css)                                                                           | Page layout                                                      |
