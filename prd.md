# Crewboard — Product Requirements Document (PRD)

**Tagline:** Good people. Great things. Together.  
**Product:** Crewboard  
**Version:** 1.0  
**Status:** Initial Product Specification  
**Platform:** Web Application  
**Initial Market:** University communities

---

## 1. Product Overview

### 1.1 Vision

Crewboard is a community-based collaboration platform that connects people who need help completing something with people who have the skills, creativity, or willingness to contribute.

The platform makes it easy for members of a shared community to turn requests into collaborative projects.

Someone might need:

- A website built for a student organization.
- A poster designed for an upcoming event.
- A signup form created for a club.
- An illustration or graphic designed.
- Help developing a software project.
- Someone to collaborate on a startup idea.
- Assistance with a technical or creative task.

Instead of searching through group chats, Discord servers, or scattered university communities, members can publish requests and discover opportunities in one organized place.

### 1.2 Core Concept

Crewboard follows a simple collaboration cycle:

**Post → Discover → Connect → Collaborate → Complete**

The platform is not intended to be another general-purpose social network or freelance marketplace.

Its primary purpose is to facilitate meaningful contributions within trusted communities.

### 1.3 Product Principles

1. **Community first:** Participation is organized around communities rather than a global marketplace.
2. **Low friction:** Posting a request and expressing interest should be straightforward.
3. **People over transactions:** Collaboration and skill-sharing are central to the experience.
4. **Trust and accountability:** Members should understand who they are collaborating with.
5. **Action-oriented:** The interface should prioritize requests and opportunities over social content.

---

## 2. Target Users

### 2.1 Request Creators

Members who need assistance with a particular task or project.

Examples:

- A club president needs a website.
- A student needs a graphic designer.
- An event organizer needs someone to build a registration form.
- A founder needs a developer to collaborate on an MVP.

Primary needs:

- Explain what they need.
- Find relevant contributors.
- Review interested members.
- Communicate with contributors.
- Track progress.

### 2.2 Contributors

Members who want to use their skills, learn, collaborate, or gain experience.

Examples:

- A CS student looking for development projects.
- A design student looking for creative opportunities.
- A student interested in joining a startup project.
- Someone willing to help with an event.

Primary needs:

- Discover interesting requests.
- Filter opportunities by skills and category.
- Express interest.
- Understand project expectations.
- Collaborate with others.

### 2.3 Community Administrators

People responsible for managing individual communities.

Examples:

- University organization administrators.
- Club presidents.
- Community moderators.

Primary needs:

- Review membership requests.
- Manage community membership.
- Maintain community quality.
- Moderate inappropriate content.

---

## 3. Product Structure

Crewboard consists of five primary areas:

1. Dashboard
2. Discover
3. Create Request
4. My Activity
5. Profile

Users can participate in multiple communities. Content and opportunities should be scoped to the communities they belong to.

---

## 4. Functional Requirements

### 4.1 Authentication and Onboarding

Users must be able to create accounts and securely access Crewboard.

Requirements:

- Email and password registration.
- Email verification.
- Login and logout.
- Password recovery.
- Persistent authenticated sessions.
- Protected application routes.
- Profile onboarding after registration.

Onboarding should collect:

- Full name.
- Username.
- Profile image (optional).
- Short biography.
- Skills and interests.
- University or organization affiliation.

University email verification may be introduced as a trust mechanism. It should not be assumed that every community requires a university email address.

### 4.2 Communities

Communities organize members and requests.

Requirements:

- Create a community.
- Browse available communities.
- Request to join a community.
- Approve or reject membership requests.
- View community members.
- Leave a community.
- Manage community membership.

Community information:

- Name.
- Description.
- Logo or image.
- Category.
- Visibility.
- Creator.
- Membership settings.

Initial membership model:

- Communities can require administrator approval.
- Users can belong to multiple communities.
- Only authorized members can access private community content.
- Each task belongs to one community.

### 4.3 Request Creation

Members must be able to publish requests describing something they need help with.

Required fields:

- Title.
- Description.
- Community.
- Category.

Optional fields:

- Required skills.
- Deadline.
- Number of contributors needed.
- Estimated time commitment.
- Compensation description.
- Attachments.

Suggested categories:

- Web Development.
- Software Engineering.
- Graphic Design.
- UI/UX Design.
- Writing and Content.
- Marketing.
- Research.
- Event Support.
- Other.

Request creators should be able to:

- Publish requests.
- Edit their requests.
- Delete or archive their requests.
- Review interested contributors.
- Approve or reject contributors.
- Mark requests as completed.

### 4.4 Discover Requests

The Discover page is the primary opportunity-discovery experience.

Users should be able to:

- Browse available requests.
- Search by title and description.
- Filter by community.
- Filter by category.
- Filter by required skills.
- Filter by status.
- Sort by newest or deadline.

Each request card should display:

- Request title.
- Short description.
- Community.
- Creator.
- Relevant skills.
- Deadline, if available.
- Number of contributors needed.
- Current status.

Request statuses:

- Open.
- In Progress.
- Completed.
- Cancelled.

### 4.5 Expressing Interest

Members should be able to privately express interest in a request.

Requirements:

- Submit an interest application.
- Include an optional introductory message.
- View application status.
- Withdraw an application.
- Prevent duplicate applications.

Application statuses:

- Pending.
- Accepted.
- Rejected.
- Withdrawn.

The request creator can review applications and approve contributors.

Expressing interest should not automatically make someone a project participant.

### 4.6 Collaboration

Once contributors are accepted, they should be able to collaborate around the request.

Initial requirements:

- View accepted contributors.
- Access task-specific discussion.
- Send and receive messages.
- View request details.
- Track collaboration status.

Only authorized participants should access private task discussions.

Advanced project-management features such as file versioning, kanban boards, and real-time collaborative editing are outside the initial MVP.

### 4.7 User Profiles

Each member should have a profile that communicates their interests and capabilities.

Profile information:

- Name.
- Username.
- Profile image.
- Biography.
- Skills.
- Interests.
- Communities.
- Completed contributions.

Users should be able to edit their own profiles.

Other members should be able to view appropriate public profile information.

---

## 5. Main User Journeys

### Journey A: Requesting Help

1. User logs in.
2. User selects a community.
3. User navigates to Create Request.
4. User enters the request details.
5. User publishes the request.
6. The request appears in the community's Discover feed.
7. Other members express interest.
8. The creator reviews applicants.
9. The creator accepts contributors.
10. Collaboration begins.

### Journey B: Finding an Opportunity

1. User logs in.
2. User opens Discover.
3. User searches or filters opportunities.
4. User opens a request.
5. User reviews the description and requirements.
6. User expresses interest with an optional message.
7. User waits for the creator's decision.
8. If accepted, the user joins the collaboration.

### Journey C: Managing a Community

1. Administrator opens their community.
2. Administrator reviews membership requests.
3. Administrator approves or rejects applicants.
4. Administrator manages members.
5. Administrator moderates inappropriate requests or content.

---

## 6. Information Architecture

### Main navigation

- Home
- Discover
- My Activity
- Communities
- Profile

### Suggested routes

| Route                       | Purpose                            |
| --------------------------- | ---------------------------------- |
| `/`                         | Landing page                       |
| `/login`                    | Authentication                     |
| `/signup`                   | Registration                       |
| `/onboarding`               | Profile setup                      |
| `/dashboard`                | Personalized dashboard             |
| `/discover`                 | Browse requests                    |
| `/tasks/[id]`               | Request details                    |
| `/tasks/create`             | Create request                     |
| `/activity`                 | Personal applications and requests |
| `/communities`              | Community discovery                |
| `/communities/[id]`         | Community overview                 |
| `/communities/[id]/members` | Community members                  |
| `/profile/[username]`       | Member profile                     |
| `/settings`                 | Account settings                   |

---

## 7. Dashboard Requirements

The dashboard should provide a personalized overview of activity.

Suggested sections:

- Welcome message.
- Requests from joined communities.
- Recommended opportunities.
- Requests created by the user.
- Pending applications.
- Active collaborations.
- Community activity.

The dashboard should prioritize actionable information rather than becoming a generic social feed.

---

## 8. Design Requirements

### 8.1 Design Direction

Crewboard should feel like a polished modern collaboration product.

The design should combine:

- The clarity of Linear.
- The approachability of Notion.
- The community-oriented experience of modern collaboration platforms.

Avoid:

- Generic dashboard templates.
- Excessive gradients.
- Overloaded cards.
- Unnecessary animations.
- Social-media-style engagement metrics.
- Excessive navigation complexity.

### 8.2 Visual Identity

Brand name: Crewboard

Tagline: Good people. Great things. Together.

The identity should communicate:

- Collaboration.
- Trust.
- Creativity.
- Community.
- Momentum.

Use a restrained, modern visual system with a distinctive primary brand color, neutral backgrounds, strong typography, and consistent spacing.

### 8.3 Responsive Design

The application must support:

- Desktop.
- Tablet.
- Mobile.

Desktop should provide the primary experience, with responsive navigation and layouts for smaller screens.

### 8.4 Accessibility

Target WCAG 2.2 AA principles:

- Keyboard navigation.
- Visible focus states.
- Semantic HTML.
- Accessible form labels.
- Sufficient color contrast.
- Appropriate screen-reader descriptions.

---

## 9. Technical Architecture

### Frontend

- Next.js App Router.
- React.
- TypeScript.
- Tailwind CSS.
- shadcn/ui.
- Lucide icons.

### Backend

- Supabase.
- PostgreSQL.
- Supabase Authentication.
- Row Level Security.
- Supabase Storage.

### Application architecture

Use:

- Server Components by default.
- Client Components only where interactivity requires them.
- Server Actions or Route Handlers for appropriate mutations.
- Zod for input validation.
- Centralized authorization checks.
- Typed database access.

The frontend must never be trusted as the sole enforcement layer for permissions.

### Database entities

Initial entities:

1. Profiles.
2. Communities.
3. Community memberships.
4. Membership requests.
5. Tasks.
6. Task skills.
7. Task interests.
8. Task participants.
9. Task messages.
10. Profile skills.
11. Profile links.
12. Notifications.
13. Reports.
14. Community invitations.

Maintain referential integrity and enforce authorization through tested database policies.

---

## 10. Security and Privacy

Requirements:

- Secure authentication.
- Server-side authorization.
- Row Level Security on application tables.
- Community-scoped access control.
- Private task discussions.
- Secure file uploads.
- Input validation.
- Rate limiting for sensitive operations.
- Protection against unauthorized profile and task modifications.
- No exposure of Supabase service-role credentials.

Users should only access information permitted by their community membership and task participation.

---

## 11. MVP Scope

The first usable release should focus on the core collaboration loop.

### Required for MVP

1. Registration and login.
2. Profile onboarding.
3. Community creation and joining.
4. Community membership management.
5. Request creation.
6. Request discovery.
7. Search and filtering.
8. Expressing interest.
9. Applicant review and approval.
10. Basic task discussions.
11. Personal activity dashboard.
12. Basic moderation and reporting.

### Outside MVP

- Payments.
- Escrow.
- Public freelancer marketplace.
- AI-powered matching.
- Advanced recommendation algorithms.
- Real-time collaborative document editing.
- Complex project-management boards.
- Mobile native applications.
- Gamification and leaderboards.

These features may be evaluated after validating the core product.

---

## 12. Success Metrics

The product should measure meaningful collaboration rather than superficial engagement.

### Acquisition

- Registered members.
- Community growth.
- Membership acceptance rate.

### Activation

- Percentage of users who join a community.
- Percentage of users who publish a request.
- Percentage of users who express interest.

### Engagement

- Requests per active community.
- Applications per request.
- Active collaborations.
- Returning weekly users.

### Core outcome metrics

- Percentage of requests receiving at least one application.
- Percentage of requests with an accepted contributor.
- Percentage of requests completed.
- Median time from publication to first application.
- Median time from publication to contributor acceptance.

The primary success metric should be:

**Successful collaborations completed per active community per month.**

---

## 13. Development Roadmap

### Phase 1 — Foundation

- Project configuration.
- Documentation.
- Database schema.
- Design system.
- Environment configuration.

### Phase 2 — Authentication and Profiles

- Supabase authentication.
- Session management.
- Protected routes.
- Profile onboarding.
- Profile editing.
- Profile ownership policies.

### Phase 3 — Communities

- Community creation.
- Community discovery.
- Membership requests.
- Membership approval.
- Community administration.

### Phase 4 — Requests

- Request creation.
- Request editing.
- Request discovery.
- Search and filtering.
- Request detail pages.

### Phase 5 — Applications

- Expressing interest.
- Application management.
- Contributor approval.
- Participant management.

### Phase 6 — Collaboration

- Task discussions.
- Notifications.
- Activity dashboard.
- Completion workflows.

### Phase 7 — Quality and Launch

- Security testing.
- RLS regression tests.
- End-to-end tests.
- Performance optimization.
- Responsive QA.
- Production deployment.

---

## 14. Product Decisions and Open Questions

The following defaults guide initial implementation:

- Users can belong to multiple communities.
- Each request belongs to one community.
- Community administrators can approve membership.
- Expressing interest is private.
- Request creators approve contributors.
- Discussions are restricted to task participants.
- Compensation is descriptive only.
- No payment processing is included.

Decisions still requiring validation:

- Whether community creation is open or administrator-controlled.
- Whether university email verification is mandatory for university communities.
- Community visibility and public discovery rules.
- Data retention and account deletion policies.
- Whether completed collaborations should have public feedback or endorsements.

---

## 15. Definition of Product Success

Crewboard succeeds when a member can enter a community, discover a meaningful opportunity or publish a request, connect with another member, and complete something together.

The experience should make collaboration feel natural, accessible, and worthwhile.

**Crewboard — Good people. Great things. Together.**
