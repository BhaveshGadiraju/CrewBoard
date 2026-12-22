# Crewboard design system

**Good people. Great things. Together.** Lead with the people and the work. Use direct verbs like “Ask for help” and “Apply to join”. The public introduction pairs a large headline with four figures gathering around a common center. Keep illustration accents away from dense working surfaces.

## Tokens

[app/globals.css](../app/globals.css) defines Tailwind theme values. Use semantic classes such as bg-background and text-foreground.

| Token | Value | Use |
| --- | --- | --- |
| background / card | #FAF8F1 / #FFFEFB | warm canvas and raised surfaces |
| foreground / muted | #192F28 / #53635B | titles and secondary text |
| primary / primary-foreground | #17634A / #FFFFFF | main action and its label |
| border / ring | #D9DED4 / #17634A | separators and keyboard focus |
| destructive | #AA3429 | destructive actions and errors |
| apricot / butter / mint | #FA8862 / #FFCF59 / #99D6B0 | illustration and quiet highlights with dark text |

- Use Helvetica Neue or Arial for UI. Body 16/24, metadata 14/20, card titles 20/28 semibold, page titles 32/40. Reserve italic Georgia for short brand phrases. The public headline scales from 44 to 104px.
- Use a 4px grid. Give related controls 8px, form rows 16px, cards 20–24px padding and sections 32–48px separation. Cap reading width near 65 characters.
- Use rounded-lg (8px) for controls, rounded-card (16px) for cards, full circles for avatars. Use a 1px border for cards and Tailwind shadow-sm only for floating surfaces.

## Patterns

Use the shared Button with one primary action per section. Secondary is outlined, ghost is for utilities, destructive requires clear consequences. Keep targets at least 44px. Inputs have visible labels, dark input boundaries, hints and inline errors associated with aria-describedby. Preserve input after errors. Focus the first invalid field. Give icon-only controls accessible names.

Task cards lead with a descriptive link, then the requester, community, deadline and a short skills list. Show status with words and icons. Avoid nested links. For empty results offer to clear filters. For loading reserve space and announce progress. Disable duplicate submission, announce results and offer retry on recoverable errors.

## Navigation plan

Public routes are /, /login and /signup. Only / exists today.

| Destination | Platform route |
| --- | --- |
| Home | /dashboard |
| Explore | /explore |
| My Tasks | /tasks, with /applications as a tab |
| Communities | /communities and /communities/[slug] |
| Profile | /profile and /profile/[id] |
| Task details, create and edit | /tasks/[id], /tasks/new, /tasks/[id]/edit |
| Inbox | /notifications |

At 1024px and above use a left sidebar with the five main destinations and community switcher. Keep notifications in the header. Below 1024px use a compact header and labelled menu with Escape dismissal and focus return. Below 768px stack cards and collapse filters into a dialog. Test at 320px and 200% zoom. Mark current links with aria-current. Use 150ms color transitions on hover, 3px offset focus outlines, text contrast of at least 4.5:1 and reduced-motion alternatives.
