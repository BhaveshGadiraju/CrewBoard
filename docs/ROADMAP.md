# Delivery roadmap

| Phase                             | Work and exit condition                                                                                                                                                                       |
| --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. Foundation                     | **Done.** Public introduction, strict tooling, env boundaries, docs and database replay.                                                                                                      |
| 2. Authentication and profiles    | **Done**, except avatars. Email confirmation, session refresh, password reset, sign-out and profile editing. Avatars are generated figures until photo uploads can be re-encoded and scanned. |
| 3. Communities                    | **Done.** Creation, optional listing, join queue, admin roles, suspension and leaving.                                                                                                        |
| 4. Task creation and discovery    | **Done**, except attachments. Create, edit, cancel, search, filters, skill matches and cursor paging. File upload is next.                                                                    |
| 5. Applications and collaboration | **Done.** Saved requests, applications, invitations, crew size, discussion, updates and completion, with race tests.                                                                          |
| 6. Notifications                  | **Done** in the app. Realtime refresh and email digests are optional later work.                                                                                                              |
| 7. Testing and launch             | **Next.** Hosted environments, custom SMTP, query plans with realistic data, manual screen reader review, backup restore and rollback rehearsal, then a pilot in one university.              |

Each phase ships its own tests, migrations and documentation. Resolve affiliation verification before opening admission. Resolve content reporting, data retention and incident ownership before the pilot.
