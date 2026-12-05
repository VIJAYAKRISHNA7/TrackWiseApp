# Design System and UX Requirements

## 1. Product experience

The application should feel like a calm, capable personal assistant workspace. The assistant is easy to reach, while the user can still manage every record through normal screens.

## 2. Visual direction

- Modern, minimal, professional productivity interface.
- Light theme as the initial default.
- Purple primary navigation accents with a purple-to-blue gradient used selectively for the sidebar or assistant emphasis.
- Neutral page backgrounds and readable text.
- Avoid excessive cards, decorative gradients, and dashboard clutter.
- Use consistent spacing, typography, borders, radii, and interaction states.

These are initial design directions. Final color tokens and component examples must be approved before implementation.

## 3. Navigation

Primary navigation:
- Home
- AI Assistant
- Tasks
- Planner
- Calendar
- Habits
- Goals
- Memory & Notes
- Analytics
- Settings

Keep the assistant entry point prominent. Analytics belongs in dashboard/reporting experiences and should not be duplicated as multiple navigation destinations.

## 4. Required screens

### 4.1 Authentication
- Sign up
- Sign in
- Forgot/reset password if supported by selected auth approach

### 4.2 Dashboard
- Greeting and date
- Assistant quick prompt
- Today's tasks
- Upcoming calendar items
- Habit progress
- Active goal progress
- Reminders
- AI suggestions with rationale and dismissal controls

### 4.3 AI Assistant
- Conversation list
- New conversation
- Message history
- Text input and send
- Suggested prompts
- Tool/workflow status
- Structured action preview
- Approve/reject controls
- Error and retry states
- Voice controls only in a later phase

### 4.4 Tasks
- List and detail
- Create/edit form
- Priority and status filters
- Due date and duration
- Subtasks in a later slice
- Empty, loading, error, and success states

### 4.5 Planner and Calendar
- Day, week, and month views
- Event details
- Proposed schedule preview
- Conflict indicators
- Clear distinction between proposed and saved events

### 4.6 Habits
- Habit list
- Habit creation/editing
- Completion action
- Schedule/frequency
- History and consistency view

### 4.7 Goals
- Goal list and detail
- Milestones
- Linked tasks
- Progress calculation explanation

### 4.8 Memory and Notes
- Notes list/editor
- Memory list and controls
- Search
- Source/context details where applicable

### 4.9 Analytics
- Task completion
- Habit history
- Goal progress
- Plan-versus-actual when data exists
- Date range and metric definitions

### 4.10 Settings
- Profile
- Timezone
- Working hours
- Notifications
- AI provider/model configuration (admin/developer configuration where appropriate)
- Memory controls
- Data export and account deletion

## 5. Design tokens

Create centralized tokens rather than hardcoding styles in individual components.

Initial direction:
- Primary: purple family.
- Accent: blue family.
- Background: light neutral.
- Surface: white or near-white.
- Text: high-contrast dark neutral.
- Muted text: accessible neutral.
- Success, warning, danger: semantic colors.

Choose exact HEX values after reviewing contrast and sample screens. Do not invent a new palette per page.

## 6. Components

Build reusable components for:
- Buttons: primary, secondary, destructive, ghost.
- Inputs, selects, date/time controls.
- Dialogs and confirmation dialogs.
- Cards and section headers.
- Badges/status labels.
- Toasts/notifications.
- Empty states.
- Loading skeletons.
- Error states.
- Tables/lists.
- Assistant message and action-preview components.

## 7. UX states

Every data-driven screen must define:
- Initial loading.
- Empty data.
- Validation error.
- API/server error.
- Success.
- Disabled state where appropriate.
- Permission-denied state.

## 8. Responsive behavior

Test at minimum:
- 375px mobile.
- 768px tablet.
- 1440px desktop.

The layout must not require horizontal scrolling for normal primary workflows at supported viewport widths.

## 9. Accessibility

- Semantic HTML.
- Keyboard navigation.
- Visible focus.
- Labels for all form controls.
- Sufficient color contrast.
- Do not communicate status using color alone.
- Dialog focus management.
- Accessible error messages.
