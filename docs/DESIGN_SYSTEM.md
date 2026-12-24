# Crewboard design system

**Good people. Great things. Together.** Lead with the people and the work. Use direct verbs like “Ask for help” and “Apply to join”. Four figures gathering around one piece of work are the brand idea. They form the logo, each person's avatar and the crew indicator, which fills one figure per person who joins. Outside the public page and Explore, keep illustration small.

## The house

Crewboard is a house with its lights on. Each request is a room, and a lit room has someone in it who needs help. The nine categories map to nine rooms in [lib/rooms.ts](../lib/rooms.ts), each with one color and one 3D set. A request keeps its room color in every list and on its own page. A community keeps one color in the same way.

The 3D house appears on the public page and on Explore. It is decoration: it is hidden from assistive technology, and everything it shows is also ordinary text and links nearby. The public page shows labelled example requests, and Explore shows only real ones. Without WebGL the painted sky remains. On a computer without a graphics chip, or with reduced motion, it is a still picture.

## Tokens

[app/globals.css](../app/globals.css) defines Tailwind theme values. Use semantic classes such as bg-background and text-foreground.

| Token                        | Light                                 | Dark                | Use                                   |
| ---------------------------- | ------------------------------------- | ------------------- | ------------------------------------- |
| background / card            | #E2F4FF / #FFFFFF                     | #141C6E / #202C94   | canvas and raised surfaces            |
| foreground / muted           | #141A52 / #474D7E                     | #FFFFFF / #C5CCFF   | titles and secondary text             |
| primary / primary-foreground | #2B36C9 / #FFFFFF                     | #FFD95A / #141A52   | links, current tab, checked boxes     |
| action / action-foreground   | #FFD12E / #141A52                     | same                | the main button                       |
| border / input               | 14% ink / #6F76A8                     | 15% white / #8F9AEE | separators and field outlines         |
| tint                         | #DFE5FF                               | #3442B8             | tags, unread and updates              |
| destructive                  | #B3261E                               | #FFB3A8             | destructive actions and errors        |
| night / cream / ink          | #1D2B9E / #FFFFFF / #141A52           | same                | brand panels and text on them         |
| sun / coral / leaf / lilac   | #FFD12E / #FF8F7A / #8FDC72 / #C9B0FF | same                | figures and highlights, with ink text |

- Put the `room` class and a `--room` color on a surface to change every token inside it to ink on that color, in both themes.
- Dark is `data-theme="dark"` on the html element. It follows the system until someone uses the light switch, which is then remembered in localStorage.
- Use Figtree for UI and Caprasimo (font-display) for headings, both self-hosted by next/font. Caprasimo has one weight, so never add bold to it. Body 16/24, metadata 14/20.
- Use a 4px grid. Give related controls 8px, form rows 16px, cards 20–28px padding and sections 32–48px separation. Cap reading width near 65 characters.
- Use rounded-xl (12px) for controls, rounded-card (18px) for cards, full circles for avatars.

## Transitions

Moving through the app should feel like moving through the house, so each transition says where you went. They use React's ViewTransition with styles in app/globals.css. A link picks its move with `transitionTypes`. Wrap a page in `Page` and a list row in `Row`, both from components/motion/page.tsx.

| Name                 | What it looks like                                       | Use                                         |
| -------------------- | -------------------------------------------------------- | ------------------------------------------- |
| door                 | an arched doorway grows until you are inside             | public page, signing in and the app         |
| floor-down, floor-up | a lift, with the floor passing by                        | between the main destinations, in nav order |
| walk-in, walk-out    | stepping closer or back                                  | a list and one of its items                 |
| sign                 | the card grows into the header of its page               | shared between the two by RoomSign          |
| next-door, back-door | sideways through a wall                                  | tabs, and log in to sign up                 |
| row-in, row-out      | a row pops in, drops away or slides to its new place     | filters, comments and applications          |
| person               | an avatar walks from the applications to the crew        | accepting someone                           |
| lights-on            | content brightens where the flickering placeholders were | loading, and the default                    |
| lights               | a circle spreads from the switch                         | changing between light and dark             |

Keep each under 800ms and never delay a click for one. Text that is waiting to move must stay readable, so scroll reveals, rows and messages move without fading. Loading screens have a heading too. A name must be unique on the page. The browser's own Back button does not animate, so pages opened from a list also have a Back link. React ignores clicks for the instant a transition takes its picture, so `EveryClick` in the root layout delivers those again. The mouse trail and confetti are canvas drawings that ignore clicks. All of this is off with reduced motion.

## Things you can click

Someone should be able to tell what is clickable before they point at it, and be in no doubt once they do. Use these classes from app/globals.css, and never give their look to something that can't be clicked.

| What                        | At rest                             | Pointed at                                     | How                     |
| --------------------------- | ----------------------------------- | ---------------------------------------------- | ----------------------- |
| Button                      | filled or outlined, on a ledge      | rises, with a thick outline and a new fill     | Button (`press`)        |
| Utility button              | a soft filled shape                 | fills with the primary color                   | Button, `ghost`         |
| Card that opens a page      | on a ledge, with a round arrow      | rises, with a thick outline and a filled arrow | `doorstep` and `Go`     |
| Link in text, person's name | bold primary with a thick underline | fills with the primary color                   | `link`                  |
| Menu item, disclosure       | bold, in the menu                   | tinted, with a primary outline                 | `nav-item`              |
| Room in the 3D house        | lit                                 | slides out while the others dim, with a label  | HouseView, `HouseLabel` |

The change is always a fill or outline as well as movement, so it still works with reduced motion. Plain cards, signs and tags stay flat.

## Patterns

Use the shared Button with one primary action per section. Secondary is outlined, ghost is for utilities, destructive requires clear consequences. Keep targets at least 44px. Inputs have visible labels, dark input boundaries, hints and inline errors associated with aria-describedby. Preserve input after errors. Focus the first invalid field. Give icon-only controls accessible names.

Task cards lead with a descriptive link, then the requester, community, deadline and a short skills list. Show status with words and icons. Avoid nested links. For empty results offer to clear filters. For loading reserve space and announce progress. Disable duplicate submission, announce results and offer retry on recoverable errors.

## Navigation plan

Public routes are /, /login, /signup and /forgot-password. New accounts go through /onboarding.

| Destination                   | Platform route                                           |
| ----------------------------- | -------------------------------------------------------- |
| Home                          | /dashboard                                               |
| Explore                       | /explore                                                 |
| My Tasks                      | /tasks, with posted, joined, applications and saved tabs |
| Communities                   | /communities, /communities/new and /communities/[slug]   |
| Profile                       | /profile and /profile/[id]                               |
| Task details, create and edit | /tasks/[id], /tasks/new, /tasks/[id]/edit                |
| Inbox                         | /notifications                                           |

At 1024px and above use a left sidebar with the five main destinations and links to each community. Keep notifications in the header. Below 1024px use a compact header, a bar with the five destinations at the bottom, and a labelled menu with Escape dismissal and focus return for the rest. Filters sit in a disclosure and live in the URL. On a request, put the person's next step first on small screens. Test at 320px and 200% zoom. Mark current links with aria-current. Use color transitions of 150ms or less on hover, 3px offset focus outlines, text contrast of at least 4.5:1 and reduced-motion alternatives.
