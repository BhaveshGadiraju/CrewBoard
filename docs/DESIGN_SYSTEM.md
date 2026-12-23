# Crewboard design system

**Good people. Great things. Together.** Lead with the people and the work. Use direct verbs like “Ask for help” and “Apply to join”. Four figures gathering around one piece of work are the brand idea. They form the logo, each person's avatar and the crew indicator, which fills one figure per person who joins. Keep large illustration on public pages.

## Tokens

[app/globals.css](../app/globals.css) defines Tailwind theme values. Use semantic classes such as bg-background and text-foreground.

| Token                        | Light                       | Dark              | Use                                    |
| ---------------------------- | --------------------------- | ----------------- | -------------------------------------- |
| background / card            | #F5F7F2 / #FFFFFF           | #0E1813 / #15231C | canvas and raised surfaces             |
| foreground / muted           | #14291F / #53635B           | #E9F1EA / #A4B6AB | titles and secondary text              |
| primary / primary-foreground | #17634A / #FFFFFF           | #8FD6B0 / #0C2118 | main action and its label              |
| border / input               | #DBE2D8 / #7B8D83           | #293C32 / #6C8377 | separators and field outlines          |
| tint                         | #E4F1E7                     | #1D3528           | tags, current page, unread and updates |
| destructive                  | #AA3429                     | #FF9D8F           | destructive actions and errors         |
| forest / cream / ink         | #0F4A37 / #FAF8F1 / #14291F | same              | brand panels and text on them          |
| apricot / butter / mint      | #FA8862 / #FFCF59 / #99D6B0 | same              | figures and highlights, with ink text  |

- Use Instrument Sans for UI and Bricolage Grotesque (font-display) for headings, both self-hosted by next/font. Body 16/24, metadata 14/20, card titles 20/28 semibold, page titles 32/40. Reserve italic Georgia for short brand phrases. The public headline scales from 44 to 104px.
- Use a 4px grid. Give related controls 8px, form rows 16px, cards 20–24px padding and sections 32–48px separation. Cap reading width near 65 characters.
- Use rounded-lg (8px) for controls, rounded-card (16px) for cards, full circles for avatars. Use a 1px border for cards and Tailwind shadow-sm only for floating surfaces.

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

At 1024px and above use a left sidebar with the five main destinations and links to each community. Keep notifications in the header. Below 1024px use a compact header and labelled menu with Escape dismissal and focus return. Filters sit in a disclosure and live in the URL. On a request, put the person's next step first on small screens. Test at 320px and 200% zoom. Mark current links with aria-current. Use 150ms color transitions on hover, 3px offset focus outlines, text contrast of at least 4.5:1 and reduced-motion alternatives.
