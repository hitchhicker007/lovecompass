# Journey Flow Implementation Guide

## Overview

The Love Compass app has been enhanced with a **Journey Flow** that replaces the direct deck selection mechanism. Users now create and participate in Journeys - curated sets of 12 randomly selected cards that both partners complete before revealing their compatibility results.

---

## Key Features

### 1. **Journey Creation** (Simplified!)
- Users can create a new journey via a Floating Action Button (FAB) on the Home page
- **No couple/onboarding required!** Anyone can create a journey
- Each journey automatically selects 12 random cards from a pool of 56+ cards
- Generates a unique invite link for another person to join
- Maximum 2 participants per journey

### 2. **Invite System**
- Each journey has a unique invite token
- Invite link format: `/join/{token}`
- Auth-gated: redirects to login if not authenticated
- Anyone can join via the link (no pre-existing relationship required)
- Journey becomes "coupled" when the second person joins

### 3. **Blind Results**
- Neither partner can see results until BOTH complete all 12 cards
- Status progression: Draft → In Progress → Waiting for Partner → Ready to Reveal → Revealed
- Results show:
  - **North Stars**: Shared non-negotiables (both chose NON_NEGOTIABLE)
  - **Terrain**: Different perspectives (different choices)
  - **Compass Prompts**: Top conversation starters
  - **Full Comparison**: All 12 cards side-by-side

### 4. **UI/UX Enhancements**
- Smooth staggered animations on journey list
- FAB with confirmation dialog
- Stacked card deck animation
- Progress indicators for both partners
- Status badges (color-coded)
- Keyboard shortcuts (←, ↑, →)
- Mobile-first responsive design

---

## Data Model

### New Tables

#### `journeys`
```prisma
- id: String (cuid)
- createdByUserId: String (FK to users)
- status: JourneyStatus enum
- inviteToken: String (unique, nullable)
- createdAt: DateTime
- updatedAt: DateTime
- revealedAt: DateTime (nullable)

NOTE: No coupleId - journeys are independent! Each journey directly connects 2 users via participants.
```

#### `journey_cards`
```prisma
- id: String (cuid)
- journeyId: String (FK to journeys)
- cardId: String (FK to cards)
- orderIndex: Int (0-11)
```

#### `journey_participants`
```prisma
- id: String (cuid)
- journeyId: String (FK to journeys)
- userId: String (FK to users)
- joinedAt: DateTime
- completedAt: DateTime (nullable)
```

### Modified Tables

#### `responses`
- Added `journeyId: String (FK, nullable)`
- Made `deckId: String (FK, nullable)`
- Supports both legacy deck flow and new journey flow

---

## API Endpoints

All endpoints are under `/journeys` and require authentication.

### Journey Management

#### `GET /journeys`
Get all journeys for the user's couple
```typescript
Response: Journey[]
{
  id: string
  status: JourneyStatus
  createdAt: string
  createdBy: User
  cardCount: number
  myProgress: { completed: boolean, responseCount: number }
  partnerProgress: { completed: boolean, responseCount: number } | null
  revealedAt: string | null
}
```

#### `POST /journeys`
Create a new journey
```typescript
Response: {
  journey: Journey
  inviteToken: string
  inviteLink: string
}
```

#### `GET /journeys/:id`
Get journey details
```typescript
Response: {
  id: string
  status: JourneyStatus
  createdAt: string
  cards: JourneyCard[] (with user's responses only)
  totalCards: number
  answeredCards: number
}
```

#### `POST /journeys/join`
Join a journey via invite token
```typescript
Body: { token: string }
Response: { message: string, journeyId: string }
```

#### `POST /journeys/:id/responses`
Save response for a card
```typescript
Body: { cardId: string, choice: Choice }
Response: Response
```

#### `POST /journeys/:id/complete`
Mark journey as complete for the user
```typescript
Response: {
  status: JourneyStatus
  message: string
}
```

#### `GET /journeys/:id/reveal`
Get reveal results (only if both completed)
```typescript
Response: {
  journeyId: string
  revealedAt: string | null
  currentUser: User
  partner: User
  northStarCount: number
  terrainCount: number
  totalCards: number
  compassPrompts: CompassPrompt[]
  comparisonData: ComparisonItem[]
}
```

---

## Frontend Routes

### New Routes

- `/app/home` - Journey list (now the default after login)
- `/app/journeys/:journeyId/play` - Journey card swipe interface
- `/app/journeys/:journeyId/reveal` - Results page
- `/join/:token` - Join journey via invite link (auth-gated)

### Legacy Routes (Kept for Compatibility)

- `/app/categories` - Browse categories
- `/app/decks/:deckId/play` - Play specific deck
- `/app/decks/:deckId/reveal` - Deck results

---

## Manual Testing Checklist

### 1. Journey Creation Flow (Simplified - No Onboarding!)
- [ ] Log in as User A (or create new account)
- [ ] Navigate to `/app/home` (should be default after login)
- [ ] **No onboarding needed!** FAB appears immediately
- [ ] Click the FAB (+ button) in bottom-right
- [ ] Confirm in the dialog
- [ ] Verify journey appears in the list with "In Progress" status
- [ ] Copy the invite link from the modal
- [ ] Verify "You: 0/12" and "Partner: Not joined"

### 2. Journey Invite Flow (Anyone Can Join!)
- [ ] Open a new incognito/private window
- [ ] Paste the invite link
- [ ] Should redirect to `/auth` (not logged in)
- [ ] Log in as User B (or create new account - **no couple requirement!**)
- [ ] Should redirect back to `/join/:token`
- [ ] Verify "Successfully Joined!" message
- [ ] Click "Start Journey"
- [ ] Verify redirected to `/app/journeys/{id}/play`
- [ ] Try having a 3rd user join same link → should get error "already has 2 participants"

### 3. Card Swipe Mechanics
- [ ] Verify progress bar shows "Card 1 of 12"
- [ ] Verify stacked card animation (3 cards visible)
- [ ] Swipe card left or click "Don't Care" → card disappears left
- [ ] Swipe card up or click "Important but Flexible" → card disappears up
- [ ] Swipe card right or click "Non-Negotiable" → card disappears right
- [ ] Test keyboard shortcuts: ← ↑ → keys
- [ ] Verify progress bar updates after each card
- [ ] Verify new cards slide up from the stack

### 4. Journey Completion - User A
- [ ] As User A, complete all 12 cards
- [ ] Verify redirect to `/app/home`
- [ ] Verify journey status is "Waiting for Partner"
- [ ] Verify "You: 12/12 ✓ Completed"
- [ ] Verify "Partner: X/12" (not completed)
- [ ] Try to access reveal page → should show "Not Ready Yet"

### 5. Journey Completion - User B
- [ ] As User B, complete all 12 cards
- [ ] Verify redirect to `/app/home`
- [ ] Verify journey status changes to "Ready to Reveal"
- [ ] Verify both show "12/12 ✓ Completed"

### 6. Reveal Results
- [ ] Either user clicks "View Results"
- [ ] Verify summary cards show:
  - North Stars count (both chose NON_NEGOTIABLE)
  - Terrain count (different choices)
  - Total cards (12)
- [ ] Verify Compass Prompts section shows top 5 discussion points
- [ ] Verify Full Comparison shows all 12 cards with both choices
- [ ] Verify color coding:
  - Rose/Pink for North Stars
  - Amber/Yellow for Terrain
  - Gray for aligned non-stars
- [ ] Click "Plan a Date Night" → redirects to date night page

### 7. Multiple Journeys
- [ ] Create a second journey as User A
- [ ] Verify both journeys appear in home list
- [ ] Verify newest appears first (desc order)
- [ ] Verify can continue incomplete journeys
- [ ] Verify can view results of completed journeys

### 8. Error Handling
- [ ] Try to join with invalid token → should show error
- [ ] Try to join journey that already has 2 participants → should show error
- [ ] Try to complete journey with <12 responses → should show error
- [ ] Try to reveal before both complete → should show "Not Ready Yet"

### 9. Responsive Design
- [ ] Test on mobile viewport (< 768px)
- [ ] Verify FAB doesn't overlap content
- [ ] Verify cards are swipeable on touch devices
- [ ] Verify journey list is readable and scrollable
- [ ] Verify reveal page formats well on mobile

### 10. Animations & Polish
- [ ] Verify staggered fade-in on journey list
- [ ] Verify FAB hover and tap animations
- [ ] Verify dialog smooth open/close
- [ ] Verify card swipe and stack animations
- [ ] Verify progress bar animation
- [ ] Verify toast notifications appear and dismiss
- [ ] Verify reduced-motion support (check browser settings)

---

## Common Issues & Solutions

### Issue: Migration fails
**Solution**: Ensure MySQL is running and DATABASE_URL is correct. Run:
```bash
cd apps/api
npx prisma migrate deploy
```

### Issue: Prisma Client out of sync
**Solution**: Regenerate Prisma Client:
```bash
cd apps/api
npx prisma generate
```

### Issue: Cards not random
**Solution**: Re-run seed to ensure 50+ cards:
```bash
cd apps/api
npm run prisma:seed
```

### Issue: Frontend build errors
**Solution**: Install dependencies:
```bash
cd apps/web
npm install
```

### Issue: Journey not appearing for partner
**Solution**: The partner must join via the invite link. Journey only appears in the home list for users who are participants. Check that they successfully joined via `/join/:token`.

---

## Environment Variables

No new environment variables required. Existing setup:

**Backend (.env)**
```
DATABASE_URL="mysql://lovecompass:compasspass123@localhost:3306/love_compass"
JWT_SECRET="your-secret-key"
JWT_REFRESH_SECRET="your-refresh-secret"
FRONTEND_URL="http://localhost:5173"
```

**Frontend (.env)**
```
VITE_API_URL="http://localhost:3000"
```

---

## Development Commands

### Start Services (Hybrid Setup)

1. Start MySQL:
```bash
docker-compose -f docker-compose.dev.yml up -d
```

2. Start API:
```bash
cd apps/api
npm run dev
```

3. Start Frontend:
```bash
cd apps/web
npm run dev
```

### Database Operations

```bash
cd apps/api

# Run migrations
npx prisma migrate dev

# Seed database
npm run prisma:seed

# View database
npx prisma studio
```

---

## Migration from Old Flow

The old deck-based flow is still functional for backwards compatibility. Users can:

1. Use the new Journey flow (recommended) via Home page
2. Use the old Categories → Decks flow via `/app/categories`

To fully migrate, you may want to:
- Update onboarding to explain Journeys
- Remove or hide Categories page from navigation
- Add migration script to convert old deck responses to journeys (optional)

---

## Next Steps & Enhancements

Potential future improvements:

1. **Journey Templates**: Allow users to create themed journeys (e.g., "Money Matters", "Future Planning")
2. **Journey Sharing**: Share results externally or with other couples
3. **Reminders**: Email/push notifications when partner completes journey
4. **Analytics**: Track which cards generate most discussion
5. **Custom Cards**: Allow couples to add their own cards to a journey
6. **Journey Replay**: Retake same 12 cards after 6 months to track growth
7. **Group Journeys**: Support more than 2 participants (friend groups, polyamorous relationships)

---

## Support

For questions or issues:
- Check the main README.md for general setup
- Review QUICK-START.md for hybrid development setup
- Check terminal logs for API errors
- Check browser console for frontend errors
- Verify database state using `npx prisma studio`
